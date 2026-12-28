const express = require("express");
const mongoose = require("mongoose");
const app = express();
const path = require("path");
const listing = require("./Models/listing.js");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js"); 
const wrapasync = require("./utils/wrapasync.js"); 
const listingSchema = require("./schema.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wonderlust";

async function main() {
       await mongoose.connect(MONGO_URL);
}

main().then(() => {
       console.log("mongoose connected");
})
       .catch((err) => {
              console.log("error", err);
       });

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));

app.use(methodOverride("_method"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.engine("ejs", ejsMate);

// validation for Listing Schema 

let validateSchema = (req,res,next)=>{
   let {error} = listingSchema.validate(req.body);
   if(error){
         let errMsg = error.details.map((el) => el.message).join(",");
       console.log("errMsg",errMsg);
           throw new ExpressError(400,errMsg)
   }
    else{
        next();
    }
}

// REST APIS 

// home route 

app.get("/", (req, res) => {
       res.send(" I am the root ");
});

// Index route 

app.get("/listings", wrapasync(async (req, res) => {
       const list = await listing.find();
       // console.log("listongs :::",list);
       res.render("listings/index.ejs", { list });
}));



// New route 

app.get("/listings/new", (req, res) => {
       // res.send("newwwwwww");
       res.render("listings/new.ejs");
});

app.post("/listings/new",validateSchema,wrapasync( async (req, res , next) => {     
       
       //      console.log("Req.body..",req.body);  
       //     console.log("listingggg", !req.body.listing);
           if(!req.body.listing){
                          return next (new ExpressError(404," please enter valid data"));
           }
           
       let newListing = new listing(req.body.listing);  
       // one of the way to store data in collection 
       // if(!newListing.title){
       //          throw new ExpressError(400,"title is missing");
       // }
       // if(!newListing.description){
       //          throw new ExpressError(400,"description is missing");
       // }
       // if(!newListing.location){
       //          throw new ExpressError(400,"location is missing");
       // }

       // best and easiest way for validating schema 

            

       await newListing.save();
       res.redirect("/listings");
       // console.log("newList ",newListing);
}));

// show route 

app.get("/listings/:id", wrapasync(async (req, res) => {
       let list = await listing.findById(req.params.id);
       res.render("listings/show.ejs", { list })
}));


// edit route

app.get("/listings/:id/edit", wrapasync(async (req, res) => {
       let list = await listing.findById(req.params.id)
       res.render("listings/edit.ejs", { list });
}));

// update route 

app.put("/listings/:id/edit", validateSchema,wrapasync( async (req, res) => {
       let data = req.body.listing;
       let id = req.params.id;
       let list = await listing.findById(req.params.id)

       //     console.log(data); 
       await listing.findByIdAndUpdate(id, data);
       res.redirect(`/listings/${id}`);

}));

// delete route 

app.delete("/listings/:id", wrapasync( async (req, res) => {
       let list = await listing.findByIdAndDelete(req.params.id);
       //       console.log("list..",list);
       res.redirect("/listings");
}));

// error handler middlewears

app.all('/{*splat}', (req, res,next) => {
       next(new ExpressError(404,"Page not found")) ;
});

app.use((err,req,res,next)=>{
       //      res.send("Something went wrong");
            let {status = 404 , message = "some error occured"} = err;
            res.status(status),res.render("error.ejs",{message});
});

app.listen(8080, () => {
       console.log("server started");
});
