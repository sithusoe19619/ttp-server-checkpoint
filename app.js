let careNotes = [
  { id: 1, plantId: 1, note: "Needs water every 2 weeks." },
  { id: 2, plantId: 1, note: "Tolerates low light well." },
  { id: 3, plantId: 3, note: "Loves humidity." },
];

let nextNoteId = 4;

let plants = [
  { id: 1, name: "Snake Plant", type: "Succulent", sunlight: "Low", watered: true },
  { id: 2, name: "Pothos", type: "Vine", sunlight: "Medium", watered: false },
  { id: 3, name: "Monstera", type: "Tropical", sunlight: "Medium", watered: true },
  { id: 4, name: "Cactus", type: "Succulent", sunlight: "High", watered: false },
];

let nextId = 5;


const express = require("express");
const app = express()
const PORT = 8080

app.use(express.json())
app.use(logger)

app.listen(PORT, () => {
    console.log(`Server is successfully running on PORT ${PORT}`)
})

function logger(req, res, next){
    console.log(req.method , req.url)
    next()
}

app.get("/" , (req, res, next) => {
    try { 
        res.send("Plant API is running.") 
    } catch(err) {
        next(err)
    }
})

app.get("/api/plants" , (req, res, next) => {
    try {
        // grab the type they asked for. if theres no ?type= in the url then this is undefined
        const type = req.query.type

        // only filter if they actually gave me a type
        if (type) {
            // go through all the plants and keep the ones where   the type matches
            const filtered = plants.filter((plant) => plant.type === type)
            return res.json(filtered) // send back the matches. the return stops it here so it doesnt send twice
        }
        // no type given so just send all of them
        // res.json(plants)
        res.json(banana)
    } catch(err) {
        next(err)
    }
})
//Explaination :        // req.query is the stuff after the ? in the url, express turns it into an object for me
                        // so /api/plants?type=Succulent gives me { type: 'Succulent' }
                        // (req.params would be the :id part of the path, but my route doesnt have one so thats empty)

app.get("/api/plants/:id", async (req, res, next) => {
    try {
        const id = Number(req.params.id)
        const eachPlant = plants.find((plant) => {
            return plant.id === id
        })

        if (eachPlant) {
            await new Promise((resolve) => setTimeout(resolve, 500))
            return res.json(eachPlant)
        } else {
            return res.status(404).json({error: "Plant not found!"})
        }
    } catch(err) {
        next(err)
    }
})

function validatePlant(req, res, next){
    try {
        if (!req.body.name || !req.body.type) {
            return res.status(400).json({error: "Name and Type are required!"})
        } else { 
            next()
        }
    } catch (err) {
        next(err)
    }
}

app.post("/api/plants" , validatePlant , (req, res, next) => {
    try {
        let newPlant = {
        id : nextId,
        name : req.body.name,
        type : req.body.type,
        sunlight: req.body.sunlight,
        watered: req.body.watered
        }
        nextId += 1

        plants.push(newPlant)

        res.status(201).json(newPlant)
    } catch(err) {
        next(err)
    }
})

app.patch("/api/plants/:id" , (req, res, next) => {
    try {
        const id = Number(req.params.id)

        const eachPlant = plants.find((plant) => {
            return plant.id === id
        })

        if(eachPlant) {
            Object.assign(eachPlant , req.body)
            res.status(200).json(eachPlant)
        } else {
            res.status(404).json({error: `Plant id cannot be found!`})
        }
    } catch(err) {
        next(err)
    }    
})

app.delete("/api/plants/:id" , (req, res, next) => {
    try {
        const id = Number(req.params.id)

        const plantIndex = plants.findIndex((plant) => {
            return plant.id === id
        })

        if (plantIndex !== -1) {
            plants.splice(plantIndex, 1)
            res.sendStatus(204)
        } else {
            res.status(404).json({error: "Plant not found!"})
        }
    } catch(err) {
        next(err)
    }
})


app.get("/api/plants/:plantId/notes" , (req, res, next) => {
    try {
        const plntId = Number(req.params.plantId)

        const NoteFilterByPlantId = careNotes.filter((note) => {
            return note.plantId === plntId
        })

        if (plntId) {
            res.json(NoteFilterByPlantId)
        } else {
            res.status(404).json({error: `Plant note not found!`})
        }
    } catch(err) {
        next(err)
    }
})

app.post("/api/plants/:plantId/notes" , (req, res, next) => {
    try {

        const plantId = Number(req.params.plantId)

        const plantFound = plants.find((plant) => {
            return plant.id === plantId
        })

        if(!plantFound){
            return res.status(404).json({error: "Plant not found!"})
        }

        let newNote = {
            id : nextNoteId,
            plantId : Number(req.params.plantId),
            note : req.body.note
        }
        nextNoteId += 1

        careNotes.push(newNote)
        
        res.status(201).json(newNote)
        
    } catch(err) {
        next(err)
    }
})

app.delete("/api/notes/:id" , (req, res, next) => {
    try{
        const id = Number(req.params.id)

        const noteIndex = careNotes.findIndex((note) => {
            return note.id === id
        })

        if(noteIndex !== -1) {
            careNotes.splice(noteIndex, 1)
            res.sendStatus(204)
        } else {
            res.status(404).json({error: "Plant not found!"})
        }
    } catch(err) {
        next(err)
    }
})

app.use(errorHandler)

function errorHandler(err, req, res, next) {
    console.error(err)
    res.sendStatus(500)
}