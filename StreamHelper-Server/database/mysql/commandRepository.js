export class CommandRepository {
    constructor(pool) {
        this.pool = pool;
    }

    async getAll() {
        const [rows] = await this.pool.execute(
            `SELECT command_key, command_message, is_enabled
            FROM commands`
        );

        return rows;
    }

    async getCommandByKey(key) {
        const [rows] = await this.pool.execute(
            `SELECT command_key, command_message, is_enabled
            FROM commands
            WHERE command_key = ?`,
            [key]
        );

        return rows[0] ?? null;
    }

    async createCommand({key, message}) {
        const [result] = await this.pool.execute(
            `INSERT INTO commands
            (command_key, command_message)
            VALUES (?, ?)`,
            [key, message]
        );

        return result.insertId;
    }

    async updateCommand({key, message, isEnabled}) {
        const [result] = await this.pool.execute(
            `UPDATE commands SET
            command_message = ?,
            is_enabled = ?
            WHERE command_key = ?`,
            [message, isEnabled, key]
        );

        return result.affectedRows === 1;
    }
}