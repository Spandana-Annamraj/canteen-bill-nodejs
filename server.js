const express = require('express');
const app = express();
 
app.use(express.static('public'));
app.use(express.urlencoded({extended:false}));


const GST_RATE =0.10;
const MENU = [
    { id : 'item1',name:'ALOO PURI',price:120},
    { id:'item2',name:'DOSA',price:70},
    {id:'item3',name:'PANI PURI',price:20},
]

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
  const gst = subtotal*GST_RATE;
  const total =subtotal+gst;
  let rows='';
  for(let i=0;i<billItems.length;i++){
    rows +=`<p>${billItems[i].name}x${billItems[i].qty} - Rs.${billItems[i].amount.toFixed(2) }</p>`;
  }
    res.send(`
        <h1>Bill</h1>
        <p>${student}</p>
        ${rows}
        <p>Subtotal :Rs.${subtotal.toFixed(2)}</p>
        <p>GST 10%:RS.${gst.toFixed(2)}</p>
        <h3>Total:Rs.${total.toFixed(2)}</h3>
        <a href ="/">New order</a>
        `);
  
});
app.listen(3000,()=>console.log('Running on http://localhost:3000'));