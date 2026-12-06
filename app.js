/* Galeri Perkahwinan Haiqal & Farhanah
   Tetamu: hantar foto + ucapan. Pemilik: lihat, simpan, muat turun dan padam.
*/
(function(){
 "use strict";
 const $=id=>document.getElementById(id);
 let db=null,storage=null,auth=null,unsubscribe=null,photos=[],pendingFile=null,current=null;
 const urlCache=new Map();
 const status=(message,error=false)=>{$("status").textContent=message;$("status").className="status"+(error?" error":"")};
 const ownerStatus=(message,error=false)=>{$("ostatus").textContent=message;$("ostatus").className="status"+(error?" error":"")};
 const busy=on=>{$("bar").hidden=!on;$("camBtn").disabled=on;$("galBtn").disabled=on;$("prevOk").disabled=on};
 const formatDate=ts=>new Date(ts).toLocaleString("ms-MY",{dateStyle:"medium",timeStyle:"short"});
 const safeName=s=>(s||"tetamu").replace(/[^a-z0-9_-]/gi,"_").slice(0,35);
 const save=(blob,name)=>{const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)};
 const validConfig=()=>window.firebase&&FIREBASE_CONFIG&&FIREBASE_CONFIG.apiKey&&!FIREBASE_CONFIG.apiKey.startsWith("GANTIKAN")&&FIREBASE_CONFIG.projectId&&!FIREBASE_CONFIG.projectId.startsWith("GANTIKAN");
 const scaled=(file,max,q,asBlob=false)=>new Promise((resolve,reject)=>{
  const source=URL.createObjectURL(file),img=new Image();
  img.onload=()=>{const ratio=Math.min(1,max/Math.max(img.width,img.height)),canvas=document.createElement("canvas");canvas.width=Math.round(img.width*ratio);canvas.height=Math.round(img.height*ratio);canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);URL.revokeObjectURL(source);
   if(asBlob)canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("Gagal memproses gambar")),"image/jpeg",q);else resolve(canvas.toDataURL("image/jpeg",q));};
  img.onerror=()=>{URL.revokeObjectURL(source);reject(new Error("Fail gambar tidak sah"))};img.src=source;
 });
 const downloadUrl=async photo=>{if(!urlCache.has(photo.path))urlCache.set(photo.path,await storage.ref(photo.path).getDownloadURL());return urlCache.get(photo.path)};
 const blobOf=async photo=>{const response=await fetch(await downloadUrl(photo));if(!response.ok)throw new Error("Gagal mendapatkan gambar");return response.blob()};

 function showModal(id){$(id).classList.add("open")}
 function hideModal(id){$(id).classList.remove("open")}
 function setMode(isOwner){$("guest").hidden=isOwner;$("owner").hidden=!isOwner;$("ownerLink").hidden=isOwner;window.scrollTo({top:0,behavior:"smooth"})}

 async function selectFile(file){
  if(!file)return;
  if(!file.type.startsWith("image/")){status("Sila pilih fail gambar yang sah.",true);return}
  if(file.size>15*1024*1024){status("Saiz gambar terlalu besar. Had maksimum 15 MB.",true);return}
  try{pendingFile=file;$("prevImg").src=await scaled(file,1000,.78);$("gname").value="";$("wish").value="";hideModal("prev");showModal("prev");}
  catch(error){status("Gambar tidak dapat dibuka. Sila cuba fail lain.",true)}
 }
 $("camBtn").onclick=()=>$("camIn").click();
 $("galBtn").onclick=()=>$("galIn").click();
 $("camIn").onchange=e=>{selectFile(e.target.files[0]);e.target.value=""};
 $("galIn").onchange=e=>{selectFile(e.target.files[0]);e.target.value=""};
 $("prevNo").onclick=$("cancelPreview").onclick=()=>{hideModal("prev");pendingFile=null};
 $("prevOk").onclick=async()=>{
  const file=pendingFile;if(!file)return;
  if(!db){status("Firebase belum dikonfigurasikan. Sila hubungi pemilik majlis.",true);return}
  busy(true);status("Sedang menghantar gambar dan ucapan…");
  try{
   const id=Date.now()+"-"+Math.random().toString(36).slice(2,9),path="photos/"+id+".jpg";
   const thumbnail=await scaled(file,480,.68),full=await scaled(file,1800,.84,true);
   await storage.ref(path).put(full,{contentType:"image/jpeg",customMetadata:{uploadedBy:"guest"}});
   await db.collection("photos").doc(id).set({
    name:$("gname").value.trim().slice(0,40)||"Tetamu",
    cap:$("wish").value.trim().slice(0,200),
    ts:Date.now(),thumb:thumbnail,path:path
   });
   pendingFile=null;hideModal("prev");$("formCard").hidden=true;$("thanks").hidden=false;status("");
  }catch(error){console.error(error);status("Penghantaran tidak berjaya. Sila cuba sekali lagi.",true)}
  finally{busy(false)}
 };
 $("again").onclick=()=>{$("thanks").hidden=true;$("formCard").hidden=false;status("")};

 function renderGallery(){
  const grid=$("ogrid");grid.replaceChildren();
  $("ocount").textContent=photos.length+" gambar dan ucapan diterima";
  $("oempty").hidden=photos.length>0;
  photos.forEach(photo=>{
   const item=document.createElement("article");item.className="gallery-item";item.tabIndex=0;item.setAttribute("role","button");item.setAttribute("aria-label","Lihat kiriman daripada "+(photo.name||"Tetamu"));
   const image=document.createElement("img");image.src=photo.thumb;image.alt="Gambar kiriman tetamu";image.loading="lazy";
   const name=document.createElement("strong");name.textContent=photo.name||"Tetamu";
   const caption=document.createElement("p");caption.textContent=photo.cap||"(Tiada ucapan)";
   const time=document.createElement("small");time.textContent=formatDate(photo.ts);
   item.append(image,name,caption,time);item.onclick=()=>openPhoto(photo);item.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openPhoto(photo)}};
   grid.appendChild(item);
  });
 }
 async function openPhoto(photo){
  current=photo;$("viewImg").src=photo.thumb;$("vName").textContent=photo.name||"Tetamu";$("vCap").textContent=photo.cap||"(Tiada ucapan)";$("vTime").textContent=formatDate(photo.ts);showModal("view");
  try{$("viewImg").src=await downloadUrl(photo)}catch(error){ownerStatus("Gambar asal tidak dapat dimuatkan.",true)}
 }
 $("viewNo").onclick=()=>hideModal("view");
 $("view").onclick=e=>{if(e.target.id==="view")hideModal("view")};
 $("dl").onclick=async()=>{if(!current)return;try{save(await blobOf(current),"haiqal-farhanah-"+safeName(current.name)+"-"+current.ts+".jpg")}catch(e){ownerStatus("Tidak dapat memuat turun gambar.",true)}};
 $("del").onclick=async()=>{
  if(!current||!confirm("Padam gambar dan ucapan ini secara kekal?"))return;
  try{await storage.ref(current.path).delete();await db.collection("photos").doc(current.id).delete();urlCache.delete(current.path);hideModal("view");ownerStatus("Kiriman berjaya dipadam.")}
  catch(error){console.error(error);ownerStatus("Gagal memadam kiriman. Semak peraturan Firebase.",true)}
 };
 const wishesText=()=>photos.map((p,i)=>(i+1)+". "+(p.name||"Tetamu")+" — "+formatDate(p.ts)+"\n"+(p.cap||"(Tiada ucapan)")).join("\n\n");
 $("dlWish").onclick=()=>save(new Blob(["UCAPAN TETAMU — HAIQAL & FARHANAH\n\n"+wishesText()],{type:"text/plain;charset=utf-8"}),"ucapan-tetamu-haiqal-farhanah.txt");
 $("dlAll").onclick=async()=>{
  if(!photos.length){ownerStatus("Belum ada gambar untuk dimuat turun.");return}
  if(!window.JSZip){ownerStatus("Komponen ZIP tidak dapat dimuatkan. Semak sambungan internet.",true);return}
  $("dlAll").disabled=true;
  try{
   const zip=new JSZip();zip.file("ucapan-tetamu.txt",wishesText());
   for(let i=0;i<photos.length;i++){ownerStatus("Menyediakan ZIP: "+(i+1)+" / "+photos.length);zip.file(String(i+1).padStart(3,"0")+"-"+safeName(photos[i].name)+".jpg",await blobOf(photos[i]))}
   save(await zip.generateAsync({type:"blob"}),"galeri-haiqal-farhanah.zip");ownerStatus("Fail ZIP berjaya disediakan.");
  }catch(error){console.error(error);ownerStatus("Muat turun ZIP gagal. Cuba muat turun semula.",true)}
  finally{$("dlAll").disabled=false}
 };

 const openLogin=()=>{$("lerr").textContent="";$("pw").value="";showModal("login");setTimeout(()=>$("pw").focus(),80)};
 $("ownerLink").onclick=e=>{e.preventDefault();openLogin()};
 $("loginNo").onclick=()=>hideModal("login");
 async function login(){
  if(!auth){$("lerr").textContent="Firebase belum dikonfigurasikan.";return}
  try{await auth.signInWithEmailAndPassword(OWNER_EMAIL,$("pw").value);hideModal("login")}
  catch(error){console.error(error);$("lerr").textContent="Log masuk gagal. Semak e-mel dan kata laluan pemilik."}
 }
 $("loginOk").onclick=login;$("pw").onkeydown=e=>{if(e.key==="Enter")login()};
 $("logout").onclick=()=>auth&&auth.signOut();

 if(!validConfig()){
  status("Mod pratonton: lengkapkan firebase-config.js untuk mengaktifkan galeri.",true);
  if(location.hash==="#pemilik")openLogin();
  return;
 }
 try{
  firebase.initializeApp(FIREBASE_CONFIG);
  db=firebase.firestore();storage=firebase.storage();auth=firebase.auth();
  auth.onAuthStateChanged(user=>{
   if(unsubscribe){unsubscribe();unsubscribe=null}
   const isOwner=!!user&&user.email===OWNER_EMAIL;
   if(isOwner){
    setMode(true);
    unsubscribe=db.collection("photos").orderBy("ts","desc").onSnapshot(snapshot=>{
     photos=snapshot.docs.map(doc=>({...doc.data(),id:doc.id}));renderGallery();
    },error=>{console.error(error);ownerStatus("Tidak dapat memuatkan galeri. Semak Firestore Rules.",true)});
   }else{
    if(user)auth.signOut();
    photos=[];setMode(false);
   }
  });
  if(location.hash==="#pemilik")openLogin();
 }catch(error){console.error(error);status("Ralat konfigurasi Firebase. Semak firebase-config.js.",true)}
})();
