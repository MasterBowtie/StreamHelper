export class HouseRepository {
    constructor (pool) {
        this.pool = pool;
    }

    async getWoods() {
        const [rows] = await this.pool.execute(
            `SELECT wall FROM house
            GROUP BY wall`
        )

        return rows;
    }

    async getStyles() {
        const [rows] = await this.pool.execute(
            `SELECT style FROM house
            GROUP BY style`
        )

        return rows;
    }

    async getSingle({wall, roof, style} = {}) {
        let query = `SELECT * FROM house`;
        let values = []
        let params = []

        if (wall !== undefined) {
            values.push(wall);
            params.push("wall = ?");
        }

        if (roof !== undefined) {
            values.push(roof);
            params.push("roof = ?");
        }

        if (style !== undefined) {
            values.push(style);
            params.push("style = ?")
        }

        if (params.length > 0) {
            query += " WHERE used = 0 AND ";
            query += params.join(" AND ");
        }
        const [rows] = await this.pool.execute(query, values);


        if (rows.length > 1) {
            let index = Math.round(Math.random() * rows.length)
            return rows[index];
        } else if (rows.length === 0) {
            return {id: 0}
        } 
        return rows[0];
    }

    async setHouse({wall, roof, style} = {}) {
        if (wall === undefined || roof === undefined || style === undefined) {
            // FIXME: Better return to match other repos
            return {
                status: "error",
                results: "Not enough data"}
        }
        const [result] = await this.pool.execute(
            `UPDATE house SET used = 1
            WHERE wall = ? AND roof = ? AND style = ?`,
            [wall, roof, style]
        );

        return result.affectedRows === 1;
    }

    async getAll() {
        return await this.pool.execute(`SELECT * FROM house`);
    }

    async getUsed() {
        const [rows] = await this.pool.execute(
            `SELECT SUM(used = 1) as done, COUNT(id) as total
            FROM house`
        )

        return rows[0];
    }
}