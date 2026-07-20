const cl = console.log;

const UserForm = document.getElementById('UserForm');
const name = document.getElementById('name');
const username = document.getElementById('username');
const email = document.getElementById('email');
const phone = document.getElementById('phone');
const addBtn = document.getElementById('addBtn');
const updBtn = document.getElementById('updBtn');
const UserBlock = document.getElementById('UserBlock');
const spinner = document.getElementById('spinner');


const BASE_URL = 'https://for-crud-13bdf-default-rtdb.asia-southeast1.firebasedatabase.app'

const USERS_URL = `${BASE_URL}/users.json`


let userArr = []

function snackbar(msg,icon){
    Swal.fire({
        title:msg,
        icon:icon,
        timer:3000
    })
}


async function MakeApiCall(method_name,api_url,body=null){
    spinner.classList.remove('d-none')
    try{
        const option = {
            method: method_name,
            body: body?JSON.stringify(body):null,
            headers:{
                'Content-Type':'application/json'
            }
        }
    
        let res = await fetch(api_url,option)
        if(!res.ok){
            throw new Error('Something Went Wrong')
        }
        return await res.json()
    }
    catch(err){
        snackbar(err,'error')
    }finally{
        spinner.classList.add('d-none')
    }
};

function createUsers(arr){
    let result = ''
    arr.forEach((u,i) => {
        result+=`
        <tr id='${u.id}'>
            <td>${arr.length - i}</td>
            <td>${u.name}</td>
            <td>${u.username}</td>
            <td>${u.email}</td>
            <td>${u.phone}</td>
            <td><i onclick='onEdit(this)' class="fa-solid fa-pen-to-square text-primary fa-2x p-2" role="button"></i></td>
			<td><i onclick='onDelete(this)' class="fa-solid fa-trash-can text-danger fa-2x p-2" role="button"></i></td>
        </tr>
        `
    });
    UserBlock.innerHTML = result
}


async function fetchUsers(){
    try{
        let res = await MakeApiCall('GET',USERS_URL)
        for (const key in res) {
            res[key].id = key
            userArr.unshift(res[key])
        }
        createUsers(userArr)
    }
    catch(err){
        snackbar(err,'error')
    }
};
fetchUsers();

async function onuserSubmit(eve){
    eve.preventDefault();

    let new_obj = {
        name: name.value,
        username: username.value,
        email: email.value,
        phone: phone.value
    }

    if(!name.value || !username.value || !phone.value || !email.value){
        return snackbar('Filling All Info Is Mandatory','warning')
    }

    try{
        let res = await MakeApiCall('POST',USERS_URL,new_obj)
        new_obj.id = res.name
        userArr.unshift(new_obj)
        createSingleUsers(new_obj)
        UserForm.reset()
        snackbar(`New User With ID ${new_obj.id} is Add Successfully..`,'success')
    }
    catch(err){
        snackbar(err,'error')
    }
}

function createSingleUsers(obj){
    let tr = document.createElement('tr')
    tr.id = obj.id
    tr.innerHTML = `
    <td>${userArr.length}</td>
            <td>${obj.name}</td>
            <td>${obj.username}</td>
            <td>${obj.email}</td>
            <td>${obj.phone}</td>
            <td><i onclick='onEdit(this)' class="fa-solid fa-pen-to-square text-primary fa-2x p-2" role="button"></i></td>
			<td><i onclick='onDelete(this)' class="fa-solid fa-trash-can text-danger fa-2x p-2" role="button"></i></td>
    `
    UserBlock.prepend(tr)
}

async function onEdit(eve){
    let edit_id = eve.closest('tr').id
    localStorage.setItem('edit_id',edit_id)

    let edit_url = `${BASE_URL}/users/${edit_id}.json`

    try{
        let res = await MakeApiCall('GET',edit_url)
        name.value = res.name;
        username.value = res.username;
        email.value = res.email;
        phone.value = res.phone

        UserForm.scrollIntoView({
            behavior:'smooth',
            block:'start'
        })

        addBtn.classList.add('d-none');
        updBtn.classList.remove('d-none');
    }
    catch(err){
        snackbar(err,'error')
    }
};

async function onUserUpdate(){
    let update_id = localStorage.getItem('edit_id');

    let update_url = `${BASE_URL}/users/${update_id}.json`

    let update_obj = {
        name: name.value,
        username: username.value,
        email: email.value,
        phone: phone.value
    }

    if(!name.value || !username.value || !phone.value || !email.value){
        return snackbar('Filling All Info Is Mandatory','warning')
    }

    try{
        await MakeApiCall('PATCH',update_url,update_obj)
        let tr = document.getElementById(update_id)
        let tds = tr.querySelectorAll('td')
        tds[1].innerText = update_obj.name
        tds[2].innerText = update_obj.username
        tds[3].innerText = update_obj.email
        tds[4].innerText = update_obj.phone

        tr.scrollIntoView({
            behavior:'smooth',
            block:'center'
        })

        addBtn.classList.remove('d-none');
        updBtn.classList.add('d-none');
        localStorage.removeItem('edit_id');
        UserForm.reset();
        snackbar(`User With ID ${update_id} is Updated Successfully..`,'success')
    }
    catch(err){
        snackbar(err,'error')
    }
};

async function onDelete(eve){
    let getConfirm = await Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!"
    })
    if(getConfirm.isConfirmed){
        let delete_id = eve.closest('tr').id

        let delete_url = `${BASE_URL}/users/${delete_id}.json`

        try{
            await MakeApiCall('DELETE',delete_url)
            eve.closest('tr').remove()

            let alt = document.querySelectorAll('#UserBlock tr')
            alt.forEach((eve,i)=>{
                eve.firstElementChild.innerText = alt.length - i
            })
            snackbar('User Deleted Successfully','success')
        }
        catch(err){
            snackbar(err,'error')
        }
    }
};



UserForm.addEventListener('submit',onuserSubmit);
updBtn.addEventListener('click',onUserUpdate);