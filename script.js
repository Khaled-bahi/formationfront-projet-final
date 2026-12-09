


const productForm = document.getElementById("product-form");
const productsTable = document.querySelector(".table-container tbody");

const nameInput = document.getElementById("name");
const skuInput = document.getElementById("sku");
const quantityInput = document.getElementById("quantite");
const priceInput = document.getElementById("price");

const submitBtn = document.getElementById("submitbtn");
const cancelBtn = document.getElementById("cancelbtn");
const formTitle = document.getElementById("formTitle");

const searchInput = document.getElementById("searchinput");
const refreshBtn = document.getElementById("refrechbtn");
const messageBox = document.getElementById("message");

const totalProducts = document.getElementById("totalProduits");
const totalQuantity = document.getElementById("quantityProduits");
const totalValue = document.getElementById("valeurProduits");
const lowStock = document.getElementById("lowstock");


const API_URL="https://api.restful-api.dev/collections/inventory-products/objects";
const API_KEY="eb8d734b-ebda-4511-9ca6-305227bcf638";

const headers={
    "x-api-key":API_KEY,
    "Content-Type":"application/json"
}

const low_quantity=5;
let products_list=[]; 
let editingid=null;


function showmessage(message,type){
    messageBox.textContent=message

    messageBox.classList.remove(
        "hidden",
        "message-err",
        "message-ok"
    )

    if(type === "success"){
        messageBox.classList.add("message-ok")
    }else{
         messageBox.classList.add("message-err")
    }




    setTimeout(()=>{
messageBox.classList.add("hidden")
messageBox.classList.remove(
    "message-ok",
    "message-err"
)
    },3000)
}



function formreste(){
    productForm.reset();
    editingid=null;

    formTitle.textContent ="Nouveau produit"
    submitBtn.textContent="Ajouter le produit"
    cancelBtn.classList.add('hidden')
}

// ADD product
async function addProducts(product){
    try{

        const response = await fetch(API_URL,{
            method:"POST",
            headers:headers,
            body:JSON.stringify(product)
        })

        if(!response.ok){
            throw new Error("impossible d'ajouté un produit")
           
        }

          await getProducts()
        showmessage('produit ajouté',"success")

    }catch(err){
        showmessage(err.message,"error")
}

}


productForm.addEventListener("submit",async function (e){
e.preventDefault()
const product={
    name:nameInput.value.trim(),
    data:{
        sku:skuInput.value.trim(),
        quantity:Number(quantityInput.value),
        price:Number(priceInput.value)
    }
}



submitBtn.disabled=true
if(editingid===null){
    await addProducts(product)
}else{
    await editproductapi(editingid,product)

}


submitBtn.disabled=false


formreste()
})



/// Get product

async function getProducts() {

    try{
        const response= await fetch(API_URL,{
            method:"GET",
            headers:headers
        })

        if(!response.ok){
            throw new Error('impossible de charger les produits!')
            
        }

        let data=await response.json();
        products_list=data;

        DisplayProduct(products_list)
        UpdateStat(products_list)


    }catch(err){

        productsTable.innerHTML=`
        <tr>
        <td class='empty' colspan="6"> ERR de chargment des produits</td>
        </tr>
        `

        showmessage(err.message,"error")
    }
    
}

function DisplayProduct(products){
    if(products.length===0){
        productsTable.innerHTML=`
        <tr>
        <td class='empty' colspan="6">aucun produit trouvé</td>
        </tr>`

        return
    }

    productsTable.innerHTML="";
    products.forEach((product)=>{

        let class_quantity="badge-ok";
        if(Number(product.data.quantity) < low_quantity  && Number(product.data.quantity)>0){
            class_quantity="badge-low"
        }else if(Number(product.data.quantity)===0){
            class_quantity="badge-out"


        }

        const valeur=Number(product.data.quantity)*Number(product.data.price);

        
     productsTable.innerHTML +=`
     
     <tr>
     <td><strong>${product.name}</strong></td>
     <td>${product.data.sku}</td>
     <td><span class="badge ${class_quantity}">${Number(product.data.quantity)}</span></td>
     <td>${Number(product.data.price)}  DA</td>
     <td>${valeur} DA</td>
     <td>
             <div class="action-table">
                <button class="btn btn-edit" onclick="editProduct('${product.id}')">Modifier</button>
                <button class="btn btn-delete"  onclick="Delete_Product('${product.id}')">supprimer</button>
              </div>
     </td>
     </tr>
     `
    })

}



// Edit product


function editProduct(id){
    const edit_product=products_list.find((item)=>item.id===id);

    if(!edit_product){
        return
    }

    editingid=edit_product.id;

    nameInput.value=edit_product.name;
    skuInput.value=edit_product.data.sku;
    quantityInput.value=edit_product.data.quantity;
    priceInput.value=edit_product.data.price;


    formTitle.textContent="Modifier le produit";
    submitBtn.textContent="Enregistrer";
    cancelBtn.classList.remove('hidden')
}


async function editproductapi(id,product){

    try{
        const response= await fetch(`${API_URL}/${id}`,{
            method:'PUT',
            headers:headers,
            body:JSON.stringify(product)
        })

        if(!response.ok){
            throw new Error('impossible de modifier ce produit')
        }

        showmessage('produit modifié',"success")
        formreste()
        await getProducts()

    }catch(err){
        showmessage(err.message,"error")
    }

}


// delete product

async function Delete_Product(id){

    const confirmation=confirm("Voulez cous vraiment supprimé ce produit");
    if(!confirmation){
        return
    }
    try{
        const response= await fetch(`${API_URL}/${id}`,{
            method:"DELETE",
            headers:headers
        })

        if(!response.ok){
            throw new Error('impossible de supprimé ce produit')
        }
        if(editingid===id){
            formreste()
        }
         showmessage('Produit supprimé',"success")
        await getProducts()

    }catch(err){
        console.log(err)
        showmessage(err.message,"error")
    }
}

cancelBtn.addEventListener('click',formreste)

// filtrage

searchInput.addEventListener('input',function (){
    const search=searchInput.value.toLowerCase().trim();

    const filtred_product=products_list.filter((product)=>{
        return(
            product.name.toLowerCase().includes(search) ||
            product.data.sku.toLowerCase().includes(search)
        )
    })


    DisplayProduct(filtred_product)
    UpdateStat(filtred_product)
})

refreshBtn.addEventListener('click',()=>{
    searchInput.value=''
    getProducts()
    
})


// stat function

function UpdateStat(products){
    let quantity=0;
    let value=0;
    let low=0;
    products.forEach((p)=>{
        quantity+=Number(p.data.quantity);
        value+= Number(p.data.quantity)*Number(p.data.price)
        if(Number(p.data.quantity)<low_quantity){
            low++
        }
    })

    totalProducts.textContent=products.length;
    totalQuantity.textContent=quantity;
    totalValue.textContent=value;
    lowStock.textContent=low
}

getProducts()