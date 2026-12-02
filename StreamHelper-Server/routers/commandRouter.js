import { Router } from "express";

export function buildCommandsRouter(components) {
    const router = Router();

    router.get("/all", async (req, res, next) => {
        return res.json(components.services.commandService.getAll());
    })

    router.put("/update", async (req, res, next) => {
        // console.log("Commands Update:", req.body)
        try {
            const {key, message, isEnabled} = req.body;

            if (typeof key !== "string" || typeof message !== "string" || typeof isEnabled !== "boolean") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid command data",
                });
            }

            const result = await components.services.commandService.update(key, message, isEnabled);

            return res.json(result);
        } catch (error) {
            next(error);
        }
        return res.json({message: "Pending"})
    })

    router.post("/create", async (req, res, next) => {
        console.log("Commands Create:", req.body)

        try {
            const {key, message} = req.body;

            if (typeof key !== "string" || typeof message !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid command data",
                });
            }

            const result = await components.services.commandService.create(key, message);

            return res.json(result);
        } catch (error) {
            res.status(400).json({message: "Unable to save Command"})
        }

        // res.json(components.services.commandService.create(req))
        return res.json({message: "Pending"})
    })

    return router;
}