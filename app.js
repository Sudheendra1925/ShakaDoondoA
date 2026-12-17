const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const path = require('path');
const app = express();
const crypto=require('crypto')
const nodemailer = require('nodemailer');
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

//////////////DB connections///////////////////////////////
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'indra@sql',
    database: 'ShakaDhoondo'
});

db.connect((err) => {
    if (err) {
        throw err;
    }
    console.log('MySQL Connected...');
});
////////////////////////////////EMAIL ///////////////////////////////
// Send OTP endpoint
  let transporter = nodemailer.createTransport({
    service: 'gmail',
      auth: {
        user: 'chatrapathi12052005@gmail.com', // your email
        pass: 'rsok ruxf gfuf ktbb' // your app password
    }
});
  app.post("/sendOtp", (req, res) => {
    const { Email,Otp } = req.query;  // Email passed in request body
  
    if (!Email) {
      return res.status(400).send("Email is required");
    }
  
    // Setup email data
    const mailOptions = {
      from: "sips",  // sender address
      to: Email,                             // recipient's email
      subject: "Your OTP Code From  Sips",              // Subject line
      text: `${Otp}`,      // OTP in text body
    };
  
    // Send the OTP via email
    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.log(error);
        return res.status(500).send('Error sending email');
      }
      console.log('Message sent: %s', info.messageId);
      res.status(200).json({ status: "success", message: "OTP sent successfully" });

    });
  });

  /////////////////////////GENERATE SMALL ID///////////////////////
  const generateSmallId = (prefix) => {
    const id = crypto.randomBytes(3).toString('hex'); 
    return `${prefix}-${id}`;
  };



  /////////////////////////////////Page APIs///////////////////////////////////////////////////


app.get('/',(req,res)=>{
    res.sendFile(path.join(__dirname, '/Home.html'));
});
app.get('/AddShakaPage',(req,res)=>{
    res.sendFile(path.join(__dirname, '/AddShaka.html'));
});
app.get('/EditShakaPage',(req,res)=>{
    res.sendFile(path.join(__dirname, '/EditShaka.html'));
});

///////////////////////////////////////////////////////////////////////////////////////////

app.post('/AddShaka',(req,res)=>{
    const ShakaId=generateSmallId('Sha');
    const {ShakaName,ShakaType,Timings,Nager,City,State,ContactNumber,Pincode,Password,RecoveryMail,Landmark}=req.body;
    const sql="Insert into shaka(ShakaId,ShakaName,ShakaType,Timings,Nager,City,State,ContactNumber,Pincode,Password,RecoveryMail,Landmark) values(?,?,?,?,?,?,?,?,?,?,?,?)";
    db.query(sql,[ShakaId,ShakaName,ShakaType,Timings,Nager,City,State,ContactNumber,Pincode,Password,RecoveryMail,Landmark],(err,result)=>{
        if(err){
console.log(err,"error");
return res.send(`<script>alert("Error adding Shaka");
  window.location.href='/';
  </script>`);
        };
         res.send(`<script>alert("Shaka Added successfully");
  window.location.href='/';
  </script>`);
    });
});

app.get('/AllShakaDetails', (req, res) => {
  db.query('SELECT * FROM Shaka', (err, results) => {
    if (err) {
      console.error('Error fetching data:', err);
      return res.status(500).json({ error: 'Error fetching data' });
    }
    res.json(results); // Send full Shaka data
  });
});

app.get('/ShakaDetails', (req, res) => {
  const {ShakaId}=req.query;
  db.query('SELECT * FROM Shaka where ShakaId=?',[ShakaId], (err, results) => {
    if (err) {
      console.error('Error fetching data:', err);
      return res.status(500).json({ error: 'Error fetching data' });
    }
    res.json(results[0]); // Send full Shaka data
  });
});


app.post('/updateshaka', (req, res) => {
  const {
    ShakaId,
    ShakaName,
    ShakaType,
    Timings,
    Nager,
    City,
    State,
    ContactNumber,
    Pincode,
    Landmark,
    Password,
    ConfirmPassword,
    RecoveryMail
  } = req.body;

  if (Password !== ConfirmPassword) {
    return res.send(`<script>alert("Password and Confirm Password do not match.");
      window.history.back();</script>`);
  }

  const sql = `
    UPDATE Shaka 
    SET ShakaName = ?, ShakaType = ?, Timings = ?, Nager = ?, City = ?, 
        State = ?, ContactNumber = ?, Pincode = ?, Landmark = ?, 
        Password = ?, RecoveryMail = ?
    WHERE ShakaId = ?
  `;

  const values = [
    ShakaName,
    ShakaType,
    Timings,
    Nager,
    City,
    State,
    ContactNumber,
    Pincode,
    Landmark,
    Password,
    RecoveryMail,
    ShakaId
  ];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error("Error updating Shaka:", err);
      return res.send(`<script>alert("Error updating Shaka.");
        window.location.href = "/";</script>`);
    }

    res.send(`<script>alert("Shaka updated successfully.");
      window.location.href = "/";</script>`);
  });
});

app.get('/DeleteShaka',(req,res)=>{
  const {shakaId}=req.query;
  
  const sql='Delete from Shaka where ShakaId=?';
  db.query(sql,[shakaId],(err,result)=>{
    if(err){
      return res.send(`<script>
        alert("error,${err}");
        window.location.href='/';      
          </script>`)
    }
    res.send(
      `<script>
        alert("Shaka deleted successfully");
        window.location.href='/';      
          </script>`
    )
  })
})


app.post('/SendForgetPassword', (req, res) => {
  let { Email, ShakaId, Password } = req.body;

  // Clean values
  Email = (Email || '').trim();
  ShakaId = (ShakaId || '').trim();
  Password = (Password || '').trim();

  console.log("Email:", Email);
  console.log("ShakaId:", ShakaId);
  console.log("Password:", Password);

  // Validate email
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(Email);
  if (!Email || !isValidEmail || !Password || !ShakaId) {
    return res.status(400).json({ status: "error", message: "Missing or invalid fields" });
  }

  const mailOptions = {
    from: "SiPS <chatrapathi12052005@gmail.com>", // ✅ full email format
    to: Email,                                     // ✅ make sure it's not null/undefined
    subject: "Your Shaka Password",
    text: `Hello,\n\nYour Shaka ID: ${ShakaId}\nYour Password: ${Password}\n\nPlease use this to log in or update details.`
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.error("Email send error:", error);
      return res.status(500).json({ status: "error", message: "Failed to send email" });
    }

    res.json({ status: "success", message: "Password sent successfully" });
  });
});


app.listen(1925,()=>{
    console.log("server started on port 1925")
})