import { Router } from "express";

function buildHouseRouter(components) {
    const router = Router();

    router.get("/",  (req, res) => {
        res.json({results: "Hello World"})
    })

    router.get('/styles', async (req, res) => {
        let woods = await components.db.houseRepository.getWoods();
        let styles = await components.db.houseRepository.getStyles();

        res.json({woods, styles});
    })

    router.post('/random', async (req, res) => {
        let results = await components.db.houseRepository.getSingle(req.body);
        res.json(results)
    })

    router.post('/set', async (req, res) => {
        let results = await components.db.houseRepository.setHouse(req.body);
        
        if (results == true) {
            results = await components.db.houseRepository.getUsed();
        }
        res.json(results);
    })

    router.get("/stats", async (req, res)=> {
        let results = await components.db.houseRepository.getUsed();

        res.json(results);
    })

    return router;
}

export { buildHouseRouter }