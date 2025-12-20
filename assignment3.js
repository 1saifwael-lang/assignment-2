
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

// //1 -------------
// const { log } = require('node:console');
// const fs = require('node:fs');
// const path = require('node:path');
// const filepath = path.resolve ('./bigdata.txt');
// const readstream = fs.createReadStream(filepath, {encoding:'utf-8'});
// readstream .on('data' ,(chunk) => {
// console.log('================================');
// console.log({ chunk });
// console.log('================================');
// })
// // const starttime = Date.now()
// // const result = fs.readFileSync(filepath , {encoding:'utf-8'});
// // console.log({result});
// // console.log(Date.now() - starttime);

// //2----------------------------------------------------------------------------
// const { log } = require('node:console');
// const fs = require('node:fs');
// const path = require('node:path');

// const filepath = path.resolve ('./source.txt');
// const destpath = path.resolve ('./dest.txt');

// const readstream = fs.createReadStream(filepath, {encoding:'utf-8'});
// const writestream = fs.createWriteStream(destpath)
// readStream.pipe(writeStream);

// readStream.on('end', () => {
//   console.log('File copied using streams')})
// //3--------------------------------------------
// const fs = require('node:fs');
// const path = require('node:path');
// const zlib = require('zlib');
// const { pipeline } = require('stream');

// const sourcePath = path.resolve('./data.txt');
// const destPath = path.resolve('./data.txt.gz');

// const readStream = fs.createReadStream(sourcePath);

// const gzip = zlib.createGzip();

// const writeStream = fs.createWriteStream(destPath);

// pipeline(readStream, gzip, writeStream, (err) => {
//   if (err) {
//     console.error('Pipeline failed:', err);
//   } else {
//     console.log('File copied and compressed using streams');
//   }
// });
//4------------------------------------------------------------------
  //const http = require ('node:http')
// let port = 3000
// http.createServer((req , res )=>{
//     //console.log(req);
//     res.write('API')
//     res.end() 
    

// }).listen(port, '127.0.0.1' , 511,()=>{
//     console.log(`server is running on port ::: ${port} `)
    
// })

app.use(express.json());

const USERS_FILE = "./users.json";

app.post("/users", (req, res) => {
  const { name, age, email } = req.body;

  // validation--
  if (!name || !age || !email) {
    return res.status(400).json({ message: "Name, age and email are required" });
  }

  
  const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));

  
  const emailExists = users.some(user => user.email === email);
  if (emailExists) {
    return res.status(400).json({ message: "Email already exists" });
  }

  // add new user
  const newUser = {
    id: Date.now(),
    name,
    age,
    email
  };

  users.push(newUser);

  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

  res.status(201).json({
    message: "User added successfully",
    user: newUser
  });
});


//5------------
app.patch("/user/:id", (req, res) => {
  const userId = parseInt(req.params.id);
  const { name, age, email } = req.body;

  // Read users from file
  const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));

  // Find user
  const userIndex = users.findIndex(user => user.id === userId);

  if (userIndex === -1) {
    return res.status(404).json({ message: "User not found" });
  }

  // Update only provided fields
  if (name !== undefined) users[userIndex].name = name;
  if (age !== undefined) users[userIndex].age = age;
  if (email !== undefined) users[userIndex].email = email;

  // Save back to JSON file
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

  res.json({
    message: "User updated successfully",
    user: users[userIndex]
  });
});

/**
 * GET /users
 */
app.get("/users", (req, res) => {
  const users = JSON.parse(fs.readFileSync(USERS_FILE , "utf8"));
  res.status(200).json(users);
});

app.get("/user/:id", (req, res) => {
  const userId = parseInt(req.params.id); // تحويل الـ ID من URL إلى رقم
  const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));

  const user = users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(200).json(user);
});
// DELETE user by ID
app.delete("/user/:id", (req, res) => {
  const userId = parseInt(req.params.id);
  let users = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));

  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex === -1)
    return res.status(404).json({ message: "User not found" });

  // Remove user from array
  const deletedUser = users.splice(userIndex, 1)[0];

  // Save updated array to JSON file
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

  res.status(200).json({
    message: "User deleted successfully",
    user: deletedUser
  });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
//-------------------------------------------------------------------------------------
//1-The Event Loop is the mechanism in Node.js 
//that allows it to perform non-blocking I/O operations even though JavaScript is single-threaded.

//2-Libuv is a C library that Node.js uses for asynchronous I/O operations

//3-  *Event Loop → to schedule callbacks.
//    *Libuv Thread Pool → for expensive tasks like file system operations.
//    *OS-level async APIs → for network operations.

//4- *Call Stack	- Holds functions to be executed. JS executes synchronously here.
//   *Event Queue	- Holds callbacks from async operations waiting to run.
//    *Event Loop	- Checks the stack and queue, moves callbacks to the stack when it’s empty.

//5- Node.js is single-threaded for JS, 
// but Libuv uses a thread pool (default 4 threads) for expensive tasks: file I/O, DNS, crypto.
//  You can change the size using environment variable :  UV_THREADPOOL_SIZE=8 node app.js

//6- *Blocking code: Stops execution until finished (e.g., fs.readFileSync).
// *Non-blocking code: Executes async operations and continues execution without waiting (e.g., fs.readFile).
