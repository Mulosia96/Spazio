(() => {
  const SCOPE = "https://www.googleapis.com/auth/drive.file";
  const DRIVE = "https://www.googleapis.com/drive/v3/files";
  const UPLOAD = "https://www.googleapis.com/upload/drive/v3/files";
  const folderMime = "application/vnd.google-apps.folder";
  let accessToken = null, tokenClient = null, folderId = null, folderFiles = [], busy = false, timer = null;
  let state = "Salvato su questo dispositivo · Drive non collegato", listeners = [];
  const emit = message => { state=message; listeners.forEach(fn=>fn(message)); };
  const escQuery = value => String(value).replace(/\\/g,"\\\\").replace(/'/g,"\\'");
  const key = (store,id) => `${store}:${id}`;
  const config = () => window.SPAZIO_CONFIG?.googleClientId || "";
  const active = () => Boolean(accessToken);
  const authHeaders = extra => ({Authorization:`Bearer ${accessToken}`,...extra});

  async function api(url, options={}) {
    const response=await fetch(url,{...options,headers:authHeaders(options.headers||{})});
    if(response.status===401){accessToken=null;emit("Sessione Drive scaduta: riconnetti Google Drive.");}
    if(!response.ok){const detail=await response.text();throw new Error(`Google Drive (${response.status}): ${detail.slice(0,350)}`);}
    if(response.status===204)return null;
    const type=response.headers.get("content-type")||"";
    return type.includes("json")?response.json():response;
  }
  async function listFiles(q) {
    const result=[];let pageToken="";
    do {const params=new URLSearchParams({q,spaces:"drive",fields:"nextPageToken,files(id,name,mimeType,modifiedTime,size,appProperties)",pageSize:"1000"});if(pageToken)params.set("pageToken",pageToken);const page=await api(`${DRIVE}?${params}`);result.push(...(page.files||[]));pageToken=page.nextPageToken||"";} while(pageToken);
    return result;
  }
  async function ensureFolder() {
    if(folderId)return folderId;
    const found=await listFiles(`name='Spazio' and mimeType='${folderMime}' and trashed=false`);
    if(found.length){folderId=found[0].id;return folderId;}
    const made=await api(DRIVE,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:"Spazio",mimeType:folderMime})});
    folderId=made.id;return folderId;
  }
  async function multipartJson(fileId, metadata, content) {
    const boundary=`spazio_${crypto.randomUUID().replaceAll("-","")}`;
    const body=`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(content)}\r\n--${boundary}--`;
    const url=fileId?`${UPLOAD}/${encodeURIComponent(fileId)}?uploadType=multipart&fields=id,name,appProperties`:`${UPLOAD}?uploadType=multipart&fields=id,name,appProperties`;
    return api(url,{method:fileId?"PATCH":"POST",headers:{"Content-Type":`multipart/related; boundary=${boundary}`},body});
  }
  async function uploadAudio(fileId, folder, id, blob) {
    if(!blob?.size)return fileId;
    const metadata={name:`audio-${id}.${blob.type.includes("mp4")?"m4a":"webm"}`,mimeType:blob.type||"application/octet-stream",parents:fileId?undefined:[folder],appProperties:{spazioKind:"audio",spazioId:id}};
    const query=`?uploadType=resumable&fields=id,name,appProperties`;
    const start=await fetch(fileId?`${UPLOAD}/${encodeURIComponent(fileId)}${query}`:`${UPLOAD}${query}`,{method:fileId?"PATCH":"POST",headers:authHeaders({"Content-Type":"application/json; charset=UTF-8","X-Upload-Content-Type":metadata.mimeType,"X-Upload-Content-Length":String(blob.size)}),body:JSON.stringify(metadata)});
    if(!start.ok)throw new Error(`Avvio caricamento audio non riuscito (${start.status}).`);
    const location=start.headers.get("Location");if(!location)throw new Error("Google Drive non ha restituito la sessione di caricamento audio.");
    const end=await fetch(location,{method:"PUT",headers:authHeaders({"Content-Type":metadata.mimeType,"Content-Range":`bytes 0-${blob.size-1}/${blob.size}`}),body:blob});
    if(!end.ok)throw new Error(`Caricamento audio non riuscito (${end.status}).`);
    return end.json();
  }
  async function downloadAudio(fileId) {const response=await api(`${DRIVE}/${encodeURIComponent(fileId)}?alt=media`);return response.blob();}
  async function deleteFile(fileId) {if(fileId)await api(`${DRIVE}/${encodeURIComponent(fileId)}`,{method:"DELETE"});}
  const itemMetadata=(folder,store,id,fileId)=>({id:fileId,name:`${store}-${id}.json`,mimeType:"application/json",parents:fileId?undefined:[folder],appProperties:{spazioKind:"item",spazioStore:store,spazioId:String(id)}});
  async function readItem(fileId){const response=await api(`${DRIVE}/${encodeURIComponent(fileId)}?alt=media`);return response.json();}

  async function sync() {
    if(!accessToken||busy)return;
    if(!window.spazioLocal){emit("Archivio locale non pronto.");return;}
    busy=true;emit("Sincronizzazione con Google Drive…");
    try {
      const folder=await ensureFolder();
      folderFiles=await listFiles(`'${escQuery(folder)}' in parents and trashed=false`);
      const remoteItems=new Map(),remoteAudio=new Map();
      for(const f of folderFiles){const p=f.appProperties||{};if(p.spazioKind==="item")remoteItems.set(key(p.spazioStore,p.spazioId),f);if(p.spazioKind==="audio")remoteAudio.set(p.spazioId,f);}
      const localRows=new Map();
      for(const store of window.spazioLocal.stores)for(const item of await window.spazioLocal.all(store))localRows.set(key(store,item.id),{store,item});
      const localTombs=new Map((await window.spazioLocal.metaAll()).filter(m=>m.store&&m.recordId).map(m=>[key(m.store,m.recordId),m]));
      const keys=new Set([...remoteItems.keys(),...localRows.keys(),...localTombs.keys()]);
      for(const k of keys){
        const remoteFile=remoteItems.get(k), local=localRows.get(k), tomb=localTombs.get(k);
        const remote=remoteFile?await readItem(remoteFile.id):null;
        const localTime=local?.item.updated||"", remoteTime=remote?.updated||"", tombTime=tomb?.updated||"";
        const latestTomb=Math.max(Date.parse(tombTime)||0,remote?.deleted?(Date.parse(remote.updated)||0):0);
        const latestRecord=Math.max(Date.parse(localTime)||0,remote&&!remote.deleted?(Date.parse(remoteTime)||0):0);
        if(latestTomb>=latestRecord&&latestTomb>0){
          const ts=tombTime&&(Date.parse(tombTime)||0)>=latestTomb?tombTime:remote.updated;
          if(local)await window.spazioLocal.remove(local.store,local.item.id,false);
          const audio=remoteAudio.get(k.split(":").slice(1).join(":"));if(audio)await deleteFile(audio.id);
          if(tomb?.updated!==ts)await window.spazioLocal.saveMeta({id:`deleted:${k}`,store:k.split(":")[0],recordId:k.slice(k.indexOf(":")+1),updated:ts});
          if(remoteFile&&(!remote?.deleted||remote.updated!==ts))await multipartJson(remoteFile.id,itemMetadata(folder,k.split(":")[0],k.slice(k.indexOf(":")+1),remoteFile.id),{id:k.slice(k.indexOf(":")+1),store:k.split(":")[0],deleted:true,updated:ts});
          continue;
        }
        if(!local||remote&&!remote.deleted&&Date.parse(remoteTime)>Date.parse(localTime)){
          if(remote&&!remote.deleted){let record=remote.record;if(record){const audio=remoteAudio.get(record.id);if(audio&&record.store==="recordings"){record.blob=await downloadAudio(audio.id);record.audioUpdated=record.audioUpdated||remote.updated;}await window.spazioLocal.save(record.store,record,false);localRows.set(k,{store:record.store,item:record});}if(tomb)await window.spazioLocal.removeMeta(tomb.id);}
          continue;
        }
        if(local&&(!remote||Date.parse(localTime)>Date.parse(remoteTime))){
          const clean={...local.item};delete clean.blob;
          const content={id:local.item.id,store:local.store,updated:local.item.updated||new Date().toISOString(),deleted:false,record:clean};
          const meta=itemMetadata(folder,local.store,local.item.id,remoteFile?.id);
          const saved=await multipartJson(remoteFile?.id,meta,content);
          if(local.store==="recordings"&&local.item.blob&&!remoteAudio.has(String(local.item.id))){const uploaded=await uploadAudio(null,folder,String(local.item.id),local.item.blob);remoteAudio.set(String(local.item.id),uploaded);local.item.audioUpdated=local.item.updated;await window.spazioLocal.save(local.store,local.item,false);}
          if(tomb)await window.spazioLocal.removeMeta(tomb.id);
          if(saved?.id)remoteItems.set(k,saved);
        } else if(local&&local.store==="recordings"&&local.item.blob&&!remoteAudio.has(String(local.item.id))){const uploaded=await uploadAudio(null,folder,String(local.item.id),local.item.blob);remoteAudio.set(String(local.item.id),uploaded);local.item.audioUpdated=local.item.updated;await window.spazioLocal.save(local.store,local.item,false);}
        else if(local&&local.store==="recordings"&&remoteAudio.has(String(local.item.id))&&!local.item.blob){const audio=await downloadAudio(remoteAudio.get(String(local.item.id)).id);local.item.blob=audio;await window.spazioLocal.save(local.store,local.item,false);}
      }
      emit("Sincronizzato con Google Drive");
    } catch(error){console.error(error);emit(error.message.includes("401")?"Ricollega Google Drive.":"Sincronizzazione non riuscita. Riprova.");}
    finally{busy=false;}
  }
  function connect() {
    if(!config()||config().startsWith("INSERISCI_")){emit("Configura il client OAuth per collegare Google Drive.");return false;}
    if(!window.google?.accounts?.oauth2){emit("Google Identity Services non è ancora pronto. Riprova tra poco.");return false;}
    tokenClient=window.google.accounts.oauth2.initTokenClient({client_id:config(),scope:SCOPE,callback:async response=>{if(response.error){emit("Accesso a Google Drive annullato o non riuscito.");return;}accessToken=response.access_token;await sync();}});
    tokenClient.requestAccessToken({prompt:"select_account"});return true;
  }
  function schedule(){if(!accessToken)return;clearTimeout(timer);timer=setTimeout(sync,1200);}
  function disconnect(){accessToken=null;folderId=null;emit("Salvato su questo dispositivo · Drive disconnesso");}
  function subscribe(fn){listeners.push(fn);fn(state);return()=>{listeners=listeners.filter(item=>item!==fn);};}
  window.spazioDrive={connect,sync,schedule,disconnect,subscribe,get connected(){return active();}};
})();
