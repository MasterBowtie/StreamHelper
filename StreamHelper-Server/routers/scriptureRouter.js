import { Router } from "express";

export function buildScriptureRouter(components) {
    const router = Router();

    router.get("/all", async (req, res) => {
        const rows = await components.db.scriptureRepository.getAllScriptures();

        res.json(rows);
    });

    router.get('/:id', async (req, res) => {
        const scripture_id = Number(req.params.id);

        if (!Number.isInteger(scripture_id) || scripture_id <= 0) {
            return res.status(400).json({error: "Invalid scripture_id"});
        }

        const result = await components.db.scriptureRepository.getScriptureById(scripture_id);

        if (!result) {
            return res.status(400).json({error: "Scripture not found"});
        }

        return res.json(result);
    });

    router.get("/daily", async(req,res) => {
        const today = getMonthDay(new Date());
    
        const result = await components.db.scriptureRepository.getByMonthDay(today);

        return res.json(result);
    });

    router.get("/daily/:collection", async(req, res) => {
        const collection_id = Number(req.params.collection);

        if (!Number.isInteger(collection_id) || collection_id <= 0) {
            return res.status(400).json({error: "Invalid collection_id"});
        }

        const today = getMonthDay(new Date());

        const result = await components.db.scriptureRepository.getByMonthDay(today, collection_id);

        res.json(result);
    });

    router.get("/date/:date", async (req, res) => {
        const date = new Date(req.params.date);

        if (Number.isNaN(date.getTime())) {
            return res.status(400).json({error: "Invalid date"});
        }
        const month_day = getMonthDay(date);
        
        const result = await components.db.scriptureRepository.getByMonthDay(month_day);

        res.json(result);
    })

    router.post("/create", async (req, res) => {
        console.log(req.body);

        const dateObject = new Date(req.body?.date);
        const collection_id = Number(req.body?.collection_id);
        const {reference, body} = req.body;

        if (!Number.isInteger(collection_id) || Number(collection_id) <= 0) {
            return res.status(400).json({error: "Invalid collection_id"});
        }
        if (Number.isNaN(dateObject.getTime())) {
            return res.status(400).json({error: "Invalid date"});
        }
        if (typeof reference !== "string" || !reference.trim()) {
            return res.status(400).json({error: "Invalid reference"});
        }
        if (typeof body !== "string" || !body.trim()) {
            return res.status(400).json({error: "Invalid body"});
        }
        const date = formatDate(dateObject);

        const results = await components.db.scriptureRepository.createScripture({date, collection_id, reference, body});

        return res.status(201).json(results);
    })

    router.put("/update", async (req, res) => {
        if (!Number.isInteger(req.body?.scripture_id) || Number.isInteger(req.body.scripture_id) <= 0) {
            return res.status(400).json({error: "Invalid scripture_id"});
        }
        const data = {
            scripture_id: Number(req.body.scripture_id)
        };

        if (req.body.reference !== undefined) {
            if (typeof req.body.reference !== "string") {
                return res.status(400).json({error: "Invalid reference"})
            }
                
            if (req.body.reference.trim()) {
                data.reference = req.body.reference;
            }
        }

        if (req.body.collection_id !== undefined) {
            const collection_id = Number(req.body.collection_id);
            if (!Number.isInteger(collection_id) || Number.isInteger(collection_id) <= 0) {
                return res.status(400).json({error: "Invalid collection_id"})
            }
            data.collection_id = collection_id;  
        }

        if (req.body.date !== undefined) {

            const date = new Date(req.body.date)
            if (Number.isNaN(date.getTime())) {
                return res.status(400).json({error: "Invalid date"});
            }
            data.date = formatDate(date);
        }
        if (req.body.body !== undefined) {
            if (typeof req.body.body !== "string") {
                return res.status(400).json({error: "Invalid body"})
            }
            if (req.body.body.trim()) {
                data.body = req.body.body;
            }
        }

        if (Object.keys(data).length === 1) {
            return res.status(400).json({error: "No valid fields provided for update"});
        }
        const results = await components.db.scriptureRepository.updateScripture(data);

        return res.json(results);
    })

    router.get('/collection/all', async (req, res) => {
        const rows = await components.db.scriptureRepository.getAllCollections();

        res.json(rows);
    })

    router.post("/collection/create", async(req, res) => {
        if (typeof req.body?.name !== "string" || !req.body.name.trim()) {
            return res.status(400).json({error: "Invalid name"});
        }
        const results = await components.db.scriptureRepository.createCollection(req.body.name);

        return res.status(201).json(results);
    })

    router.put("/collection/update", async(req, res) => {
        const collection_id = Number(req.body?.collection_id);
        if (!Number.isInteger(collection_id) || collection_id <= 0) {
            return res.status(400).json({error: "Invalid collection_id"});
        }
        if (typeof req.body?.name !== "string" || !req.body.name.trim()) {
            return res.status(400).json({error: "Invalid name"});
        }

        const results = await components.db.scriptureRepository.updateCollection({collection_id, name: req.body.name.trim()});

        return res.json(results);
    })

    return router;
}

function getMonthDay(date) {
    return [String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2,"0")].join('-');
}

function formatDate(date) {
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2,"0"),
        String(date.getDate()).padStart(2,"0")
    ].join("-")
}