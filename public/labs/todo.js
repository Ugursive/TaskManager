const tasks=[];const form=document.querySelector('#form'),title=document.querySelector('#title'),search=document.querySelector('#search'),list=document.querySelector('#tasks');
let id=0;
function render(){list.replaceChildren();for(const task of tasks.filter(t=>t.title.toLowerCase().includes(search.value.toLowerCase()))){const li=document.createElement('li');li.textContent=task.title;const b=document.createElement('button');b.textContent='Удалить';b.addEventListener('click',()=>{tasks.splice(tasks.findIndex(t=>t.id===task.id),1);render();});li.append(b);list.append(li);}}
form.addEventListener('submit',e=>{e.preventDefault();if(title.value.trim())tasks.push({id:++id,title:title.value.trim()});title.value='';render();});search.addEventListener('input',render);
