const mongoose  = require("mongoose");
const initdata = require("./data.js");

const listing = require("../Models/listing.js");
let MONGO_URL = "mongodb://127.0.0.1:27017/wonderlust";


async function main() {
         await  mongoose.connect(MONGO_URL);
}

main().then(()=>{
   console.log("Mongoose is connected");
})
.catch((err)=>{
    console.log("error" , err); 
});

async function insertDb() { 
         await listing.deleteMany({});
         await listing.insertMany(initdata.data);
             console.log("dataInserted");
            //  console.log("data ", await listing.find());

}

insertDb();
