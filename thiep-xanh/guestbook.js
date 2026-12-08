(() => {
  const url = 'https://script.google.com/macros/s/AKfycbw3fePi98zXSe3GX3ZM6m6redOdW6qkuctafCqRoUaqDaaYPHzLvNL68yoeMK4JoeE/exec';
  const form = document.getElementById('rsvp');
  const box = document.createElement('div');
  box.className = 'wish-book';
  const status = document.createElement('p');
  status.setAttribute('role','status');
  const list = document.createElement('div');
  list.className = 'wish-list'; list.tabIndex = 0;
  list.setAttribute('aria-label','Lời chúc gửi cô dâu chú rể');
  box.append(status,list); form.after(box);
  let busy = false, pending = null;
  function read() {
    return new Promise((resolve,reject) => {
      const callback = 'wish_' + Date.now() + '_' + Math.random().toString(36).slice(2);
      const script = document.createElement('script');
      function cleanup(){ clearTimeout(timer); delete window[callback]; script.remove(); }
      const timer = setTimeout(() => {cleanup();reject(Error('Chưa tải được lời chúc.'));},15000);
      window[callback] = data => {cleanup();data.ok && Array.isArray(data.wishes) ? resolve(data.wishes) : reject(Error('Chưa tải được lời chúc.'));};
      script.onerror = () => {cleanup();reject(Error('Chưa tải được lời chúc.'));};
      script.src = url + '?action=wishes&callback=' + callback;
      document.head.append(script);
    });
  }
  function sizeList(){
    const rows=[...list.children].slice(0,5);
    list.style.maxHeight = Math.min(650,rows.reduce((h,row)=>h+row.getBoundingClientRect().height+10,0))+'px';
  }
  function render(wishes){
    list.replaceChildren();
    wishes.forEach(w => {
      const row=document.createElement('article'), name=document.createElement('b'), message=document.createElement('p');
      row.className='wish-row'; name.textContent=w.name; message.textContent=w.message;
      row.append(name,message); list.append(row);
    });
    requestAnimationFrame(sizeList);
  }
  async function load(){
    try {const wishes=await read();render(wishes);status.textContent=wishes.length ? 'Lời chúc yêu thương · cuộn để xem thêm' : 'Hãy gửi lời chúc đầu tiên cho chúng mình nhé.';}
    catch(e){status.textContent=e.message+' Bấm để thử lại.';}
  }
  status.onclick=()=>{if(!busy)load();};
  // Capture prevents the older form handler from claiming success before a confirmed write.
  form.addEventListener('submit',async e => {
    e.preventDefault(); e.stopImmediatePropagation();
    if(busy || !form.reportValidity()) return;
    const data=new FormData(form), name=String(data.get('ten')||'').trim(), message=String(data.get('loi_chuc')||'').trim();
    if(!name || !message){status.textContent='Anh chị vui lòng nhập tên và lời chúc.';return;}
    if(!pending || pending.name!==name || pending.message!==message) pending={name,message,id:crypto.randomUUID()};
    const request=pending;
    const body=new URLSearchParams(data);
    body.set('action','wish');body.set('request_id',request.id);
    busy=true; const button=form.querySelector('button[type="submit"]');button.disabled=true;
    status.textContent='Đang gửi và kiểm tra lời chúc…';
    try {
      await fetch(url,{method:'POST',mode:'no-cors',body});
      let saved=false;
      for(let n=0;n<5;n++) {
        const wishes=await read();
        if(wishes.some(w=>w.id===request.id)) {render(wishes);saved=true;break;}
        await new Promise(resolve=>setTimeout(resolve,2000));
      }
      if(!saved) throw Error('Chưa xác nhận được lời chúc đã lưu. Vui lòng thử lại, nội dung vẫn được giữ.');
      status.textContent='Cảm ơn '+name+'! Lời chúc đã lưu và hiện bên dưới.';
      form.reset(); pending=null; list.scrollTop=0;
    } catch(e){status.textContent=e.message || 'Chưa gửi được, vui lòng thử lại.';}
    finally {busy=false;button.disabled=false;}
  },true);
  window.addEventListener('resize',sizeList);
  document.getElementById('envelope').addEventListener('click',()=>setTimeout(sizeList,3000));
  load();
})();
