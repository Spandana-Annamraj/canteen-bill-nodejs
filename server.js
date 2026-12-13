const express = require('express');
const fs = require('fs');
const app = express();

app.use(express.static('public'));
app.use(express.urlencoded({extended:false}));

const GST_RATE =0.10;
const MENU = [
    { id : 'item1',name:'ALOO PURI',price:120},
    { id:'item2',name:'DOSA',price:70},
    {id:'item3',name:'PANI PURI',price:20},
]

let orders = [];
if(fs.existsSync('orders.json')){
  orders = JSON.parse(fs.readFileSync('orders.json'));
}
let orderNo = 1001 + orders.length;

app.get('/menu',(req,res)=>{
  res.json(MENU);
});
app.get('/orders',(req,res)=>{
  res.json(orders);
});

app.get('/orders/:id',(req,res)=>{
  let found = null;
  for(let i=0;i<orders.length;i++){
    if(orders[i].orderId===req.params.id){
      found = orders[i];
    }
  }
  if(found===null){
    return res.status(404).json({message:'Order not found'});
  }
  res.json(found);
});

app.post('/bill',(req,res)=>{
  const student = req.body.student;
  let subtotal =0;
  let billItems =[]; 
  for(let i=0;i<MENU.length;i++){
    const qty =Number(req.body[MENU[i].id])||0;
    if(qty>0){
        billItems.push({name:MENU[i].name,qty:qty,amount:MENU[i].price*qty});
        subtotal = subtotal +MENU[i].price*qty;
    }
  }

  if(billItems.length===0){
    return res.send(`
        <link rel="stylesheet" href="/style.css">
        <h1>Geethanjali Canteen</h1>
        <p>Please order at least one item.</p>
        <a href="/">Go back</a>
    `);
  }

  const gst = subtotal*GST_RATE;
  const total =subtotal+gst;
  let rows='';
  for(let i=0;i<billItems.length;i++){
    rows +=`<div class ="row"><span>${billItems[i].name} x ${billItems[i].qty} - Rs.${billItems[i].amount.toFixed(2)}</span></div>`;
  }

  orders.push({orderId:'ORD-'+orderNo,student:student,items:billItems,subtotal:subtotal,gst:gst,total:total});
  fs.writeFileSync('orders.json',JSON.stringify(orders,null,2));

    res.send(`
        <link rel="stylesheet" href="/style.css">
        <div class="billbox">
            <h1>Bill ORD-${orderNo}</h1>
            <p class="student">${student}</p>
            ${rows}
            <div class="row line"><span>Subtotal</span><span>Rs.${subtotal.toFixed(2)}</span></div>
            <div class="row"><span>GST 10%</span><span>Rs.${gst.toFixed(2)}</span></div>
            <div class="row total"><span>Total</span><span>Rs.${total.toFixed(2)}</span></div>
            <p class="saved">Order saved</p>
            <a href="/">New order</a>
        </div>
        `);

  orderNo = orderNo + 1;
});

app.listen(3000,()=>console.log('Running on http://localhost:3000'));