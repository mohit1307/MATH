let formtext = document.getElementById("formtype");
let addbtn = document.getElementById("addbtn");
let clearbtn = document.getElementById("clearbtn");
let tasklist = document.getElementById("tasklist");
let container = document.querySelector(".container");

addbtn.addEventListener("click", function() {
let value = formtext.value.trim();
if (value ==="") return;
let li = document.createElement("li");
li.textContent = value;

let btndelete = document.createElement("button");
btndelete.textContent = "Delete";
li.appendChild(btndelete);

btndelete.addEventListener("click" , function()
{
  li.remove();
  tasklist.innerHTML="";

});
 tasklist.appendChild(li);

formtext.value = "";

btndelete.classList.add("deletebtn");
li.classList.add("li-list");
});
clearbtn.addEventListener("click" , function()
{
  tasklist.innerHTML="";
});
