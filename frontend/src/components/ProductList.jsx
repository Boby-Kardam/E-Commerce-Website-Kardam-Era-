import React, { useEffect, useState } from 'react'
import '../App.css';
import { Link } from 'react-router-dom';

function ProductList() {
    const [products, setProducts] = useState([]);

    useEffect(() => {
        getProducts();
    },[]);

    const getProducts = async() => {
        let result = await fetch('https://e-commerce-website-kardam-era.onrender.com',{
            headers: {
                authorization: JSON.parse(localStorage.getItem('token'))
            }
        });
        result = await result.json();
        setProducts(result);
    }

    const deleteProduct = async (id) => {
        let result = await fetch(`https://e-commerce-website-kardam-era.onrender.com/${id}`,{
            method:"Delete"
        });
        result = await result.json();
        if(result){
            getProducts();
        }
    }

    const searchHandle = async (event) => {
        let key = event.target.value;
        if(key){
            let result = await fetch(`https://e-commerce-website-kardam-era.onrender.com/${key}`);
            result = await result.json();
            if(result){
               setProducts(result);
        }else{
            getProducts();
        }
        }
    }



  return (
    <div className='products-list'>
        <h3>Product List</h3>
        <input className='searchBox' type="text" placeholder='Search Product'
        onChange={searchHandle}
         />
        <ul>
            <li><b>Sr.No.</b></li>
            <li><b>Name</b></li>
            <li><b>Price</b></li>
            <li><b>Category</b></li>
            <li><b>Company</b></li>
            <li><b>Operation</b></li>
        </ul>
        {
            products.length > 0 ? products.map((item,index)=>
                <ul key={item._id}>
                   <li>{index+1}</li>
                   <li>{item.name}</li>
                   <li>{item.price}</li>
                   <li>{item.category}</li>
                   <li>{item.company}</li>
                   <li>
                    <button onClick={() => deleteProduct(item._id)}>Delete</button>
                    <Link to={'/update/' + item._id}>Update</Link>
                   </li>
                </ul>
            )
            : <h1>No Result</h1>
        }
    </div>
  )
}

export default ProductList
