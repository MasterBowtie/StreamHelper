export class ScriptureRepository {
    constructor(pool) {
        this.pool = pool;
    }

    async getAllScriptures() {
        const [rows] = await this.pool.execute(
            `SELECT s.scripture_id, s.date, s.reference, c.name AS collection, s.month_day, s.body
            FROM scripture s
            JOIN scripture_collections c on c.collection_id = s.collection_id
            ORDER BY s.month_day ASC`
        );
        
        return rows;
    }

    async getScriptureById(scripture_id) {
        const [rows] = await this.pool.execute(
            `SELECT s.scripture_id, s.date, s.reference, c.name AS collection, s.month_day, s.body
            FROM scripture s
            JOIN scripture_collections c on c.collection_id = s.collection_id
            WHERE s.scripture_id = ?`, [scripture_id]
        );

        return rows[0] ?? null;
    }

    async getAllCollections() {
        const [rows] = await this.pool.execute(
            `SELECT collection_id, name
            FROM scripture_collections
            ORDER BY collection_id ASC`
        );

        return rows;
    }

    async getByCollection(collection_id) {
        const [rows] = await this.pool.execute(
            `SELECT s.scripture_id, s.date, s.reference, c.name AS collection, s.month_day, s.body
            FROM scripture s
            JOIN scripture_collections c on c.collection_id = s.collection_id
            WHERE s.collection_id = ?
            ORDER BY s.month_day ASC
            `, [collection_id]
        )

        return rows;
    }

    async getByMonthDay(month_day, collection_id) {

        let query = `SELECT s.scripture_id, s.reference, c.name AS collection, s.month_day, s.body
            FROM scripture s
            JOIN scripture_collections c on c.collection_id = s.collection_id
            WHERE s.month_day = ?`;
        const values = [month_day]

        if (collection_id !== undefined) {
            query += " AND s.collection_id = ?"
            values.push(collection_id);
        }
        query += `ORDER BY s.collection_id ASC`
        
        const [rows] = await this.pool.execute(query, values);

        return rows;
    }

    async createScripture({reference, collection_id, date, body}) {
        const month_day = date.substring(5, 10);
        const [result] = await this.pool.execute(
            `INSERT INTO scripture (
                date, reference, collection_id, month_day, body)
            VALUES (?, ?, ?, ?, ?)`,
            [date, reference, collection_id, month_day, body]
        );

        return result.insertId;
    }

    async updateScripture({scripture_id, reference, collection_id, date, body}) {
        if (!scripture_id) {
            console.error(`updateScripture(): Missing scripture_id`);
            return false;
        }

        let query = `UPDATE scripture SET `;
        const values = [];
        const updates = [];
        if (reference !== undefined) {
            updates.push(`reference = ?`);
            values.push(reference)
        }
        if (collection_id !== undefined) {
            updates.push(`collection_id = ?`);
            values.push(collection_id)
        }
        if (body !== undefined) {
            updates.push(`body = ?`);
            values.push(body)
        }
        if (date !== undefined) {
            const month_day = date.substring(5,10);
            updates.push(`month_day = ?`);
            values.push(month_day);
            updates.push(`date = ?`);
            values.push(date)
        }

        if (updates.length === 0) {
            console.error("updateScripture(): Called with no fields to update");
            return false;
        } 

        query += updates.join(", ");
        query += ' WHERE scripture_id = ?';
        values.push(scripture_id);

        const [result] = await this.pool.execute(query,values);
        return result.affectedRows === 1;
    }

    async deleteScripture(scripture_id) {
        const [result] = await this.pool.execute(`
            DELETE FROM scripture
            WHERE scripture_id = ?`, [scripture_id]);

        return result.affectedRows === 1;
    }

    async createCollection(name) {
        const [result] = await this.pool.execute(`
                INSERT INTO scripture_collections
                (name) VALUES (?)
            `, [name]);
        
        return result.insertId;
    }

    async updateCollection({collection_id, name}) {
        const [result] = await this.pool.execute(`
                UPDATE scripture_collections SET
                    name = ?
                WHERE collection_id = ? 
            `, [name, collection_id]);
        
        return result.affectedRows === 1;
    }

    async deleteCollection(collection_id) {
        const [result] = await this.pool.execute(`
            DELETE FROM scripture_collections
            WHERE scripture_id = ?`, [collection_id]);

        return result.affectedRows === 1;
    }

}