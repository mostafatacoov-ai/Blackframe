import 'server-only';
import type { Pool, PoolConnection, RowDataPacket } from 'mysql2/promise';

// The hosting plan has no shell, so the app creates and upgrades its own tables
// the first time it talks to the database. Never edit a migration that has been
// deployed: add a new one at the end of the list instead.
//
// DDL can't be rolled back in MySQL, so every statement has to be safe to run twice.

const TABLE = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';

const migrations: { id: number; name: string; statements: string[] }[] = [
  {
    id: 1,
    name: 'initial',
    statements: [
      `CREATE TABLE IF NOT EXISTS users (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        email VARCHAR(190) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(20) NOT NULL DEFAULT 'staff',
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        last_login_at DATETIME NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_users_email (email)
      ) ${TABLE}`,

      `CREATE TABLE IF NOT EXISTS sessions (
        id CHAR(64) CHARACTER SET ascii NOT NULL PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL,
        ip VARCHAR(64) NULL,
        user_agent VARCHAR(255) NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        last_seen_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        expires_at DATETIME NOT NULL,
        KEY ix_sessions_user (user_id),
        KEY ix_sessions_expires (expires_at),
        CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
      ) ${TABLE}`,

      `CREATE TABLE IF NOT EXISTS rate_limits (
        bucket VARCHAR(120) CHARACTER SET ascii NOT NULL PRIMARY KEY,
        hits INT UNSIGNED NOT NULL DEFAULT 0,
        resets_at DATETIME NOT NULL,
        KEY ix_rate_limits_resets (resets_at)
      ) ${TABLE}`,

      `CREATE TABLE IF NOT EXISTS settings (
        name VARCHAR(80) CHARACTER SET ascii NOT NULL PRIMARY KEY,
        value LONGTEXT NULL,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ${TABLE}`,

      `CREATE TABLE IF NOT EXISTS counters (
        name VARCHAR(60) CHARACTER SET ascii NOT NULL PRIMARY KEY,
        value INT UNSIGNED NOT NULL DEFAULT 0
      ) ${TABLE}`,

      `CREATE TABLE IF NOT EXISTS clients (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(160) NOT NULL,
        company VARCHAR(160) NULL,
        email VARCHAR(190) NULL,
        phone VARCHAR(40) NULL,
        website VARCHAR(255) NULL,
        city VARCHAR(120) NULL,
        country VARCHAR(120) NULL,
        address VARCHAR(500) NULL,
        tax_number VARCHAR(80) NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        source VARCHAR(20) NULL,
        currency CHAR(3) NOT NULL DEFAULT 'EGP',
        notes TEXT NULL,
        created_by INT UNSIGNED NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY ix_clients_status (status),
        KEY ix_clients_email (email),
        KEY ix_clients_name (name),
        CONSTRAINT fk_clients_created_by FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
      ) ${TABLE}`,

      `CREATE TABLE IF NOT EXISTS projects (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        client_id INT UNSIGNED NOT NULL,
        name VARCHAR(200) NOT NULL,
        type VARCHAR(20) NOT NULL DEFAULT 'website',
        status VARCHAR(20) NOT NULL DEFAULT 'planning',
        priority VARCHAR(20) NOT NULL DEFAULT 'normal',
        is_24h TINYINT(1) NOT NULL DEFAULT 0,
        description TEXT NULL,
        url VARCHAR(255) NULL,
        print_file VARCHAR(500) NULL,
        print_quantity VARCHAR(60) NULL,
        print_size VARCHAR(160) NULL,
        print_resin VARCHAR(120) NULL,
        print_color VARCHAR(60) NULL,
        print_finish VARCHAR(160) NULL,
        print_volume VARCHAR(40) NULL,
        print_time VARCHAR(40) NULL,
        start_date DATE NULL,
        deadline_at DATETIME NULL,
        completed_at DATETIME NULL,
        budget DECIMAL(14,2) NULL,
        currency CHAR(3) NOT NULL DEFAULT 'EGP',
        assigned_to INT UNSIGNED NULL,
        created_by INT UNSIGNED NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY ix_projects_client (client_id),
        KEY ix_projects_status_deadline (status, deadline_at),
        CONSTRAINT fk_projects_client FOREIGN KEY (client_id) REFERENCES clients (id) ON DELETE RESTRICT,
        CONSTRAINT fk_projects_assigned FOREIGN KEY (assigned_to) REFERENCES users (id) ON DELETE SET NULL,
        CONSTRAINT fk_projects_created_by FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
      ) ${TABLE}`,

      `CREATE TABLE IF NOT EXISTS requests (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(160) NOT NULL,
        company VARCHAR(160) NULL,
        email VARCHAR(190) NULL,
        phone VARCHAR(40) NULL,
        type VARCHAR(20) NOT NULL DEFAULT 'other',
        source VARCHAR(20) NOT NULL DEFAULT 'website',
        is_24h TINYINT(1) NOT NULL DEFAULT 0,
        status VARCHAR(20) NOT NULL DEFAULT 'new',
        priority VARCHAR(20) NOT NULL DEFAULT 'normal',
        message TEXT NULL,
        extra TEXT NULL,
        locale CHAR(2) NULL,
        estimated_value DECIMAL(14,2) NULL,
        currency CHAR(3) NOT NULL DEFAULT 'EGP',
        lost_reason VARCHAR(255) NULL,
        follow_up_at DATETIME NULL,
        first_contacted_at DATETIME NULL,
        closed_at DATETIME NULL,
        assigned_to INT UNSIGNED NULL,
        client_id INT UNSIGNED NULL,
        project_id INT UNSIGNED NULL,
        created_by INT UNSIGNED NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY ix_requests_status_created (status, created_at),
        KEY ix_requests_created (created_at),
        KEY ix_requests_follow_up (follow_up_at),
        KEY ix_requests_client (client_id),
        CONSTRAINT fk_requests_assigned FOREIGN KEY (assigned_to) REFERENCES users (id) ON DELETE SET NULL,
        CONSTRAINT fk_requests_client FOREIGN KEY (client_id) REFERENCES clients (id) ON DELETE SET NULL,
        CONSTRAINT fk_requests_project FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE SET NULL,
        CONSTRAINT fk_requests_created_by FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
      ) ${TABLE}`,

      `CREATE TABLE IF NOT EXISTS tasks (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        details TEXT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'todo',
        priority VARCHAR(20) NOT NULL DEFAULT 'normal',
        due_at DATETIME NULL,
        completed_at DATETIME NULL,
        project_id INT UNSIGNED NULL,
        client_id INT UNSIGNED NULL,
        request_id INT UNSIGNED NULL,
        assigned_to INT UNSIGNED NULL,
        created_by INT UNSIGNED NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY ix_tasks_status_due (status, due_at),
        KEY ix_tasks_project (project_id),
        CONSTRAINT fk_tasks_project FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE,
        CONSTRAINT fk_tasks_client FOREIGN KEY (client_id) REFERENCES clients (id) ON DELETE CASCADE,
        CONSTRAINT fk_tasks_request FOREIGN KEY (request_id) REFERENCES requests (id) ON DELETE CASCADE,
        CONSTRAINT fk_tasks_assigned FOREIGN KEY (assigned_to) REFERENCES users (id) ON DELETE SET NULL,
        CONSTRAINT fk_tasks_created_by FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
      ) ${TABLE}`,

      // Money records use RESTRICT: a client or invoice with payments can't be deleted by accident.
      `CREATE TABLE IF NOT EXISTS invoices (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        number VARCHAR(40) CHARACTER SET ascii NOT NULL,
        client_id INT UNSIGNED NOT NULL,
        project_id INT UNSIGNED NULL,
        state VARCHAR(10) NOT NULL DEFAULT 'draft',
        issue_date DATE NOT NULL,
        due_date DATE NULL,
        currency CHAR(3) NOT NULL,
        subtotal DECIMAL(14,2) NOT NULL DEFAULT 0,
        discount DECIMAL(14,2) NOT NULL DEFAULT 0,
        tax_rate DECIMAL(5,2) NOT NULL DEFAULT 0,
        tax DECIMAL(14,2) NOT NULL DEFAULT 0,
        total DECIMAL(14,2) NOT NULL DEFAULT 0,
        notes TEXT NULL,
        sent_at DATETIME NULL,
        created_by INT UNSIGNED NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_invoices_number (number),
        KEY ix_invoices_client (client_id),
        KEY ix_invoices_state_due (state, due_date),
        KEY ix_invoices_issue (issue_date),
        CONSTRAINT fk_invoices_client FOREIGN KEY (client_id) REFERENCES clients (id) ON DELETE RESTRICT,
        CONSTRAINT fk_invoices_project FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE SET NULL,
        CONSTRAINT fk_invoices_created_by FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
      ) ${TABLE}`,

      `CREATE TABLE IF NOT EXISTS invoice_items (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        invoice_id INT UNSIGNED NOT NULL,
        line_no INT UNSIGNED NOT NULL DEFAULT 0,
        description VARCHAR(500) NOT NULL,
        quantity DECIMAL(12,3) NOT NULL DEFAULT 1,
        unit_price DECIMAL(14,2) NOT NULL DEFAULT 0,
        amount DECIMAL(14,2) NOT NULL DEFAULT 0,
        KEY ix_invoice_items_invoice (invoice_id, line_no),
        CONSTRAINT fk_invoice_items_invoice FOREIGN KEY (invoice_id) REFERENCES invoices (id) ON DELETE CASCADE
      ) ${TABLE}`,

      `CREATE TABLE IF NOT EXISTS payments (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        client_id INT UNSIGNED NOT NULL,
        project_id INT UNSIGNED NULL,
        invoice_id INT UNSIGNED NULL,
        amount DECIMAL(14,2) NOT NULL,
        currency CHAR(3) NOT NULL,
        method VARCHAR(20) NOT NULL DEFAULT 'bank',
        paid_on DATE NOT NULL,
        reference VARCHAR(120) NULL,
        notes VARCHAR(500) NULL,
        created_by INT UNSIGNED NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        KEY ix_payments_paid_on (paid_on),
        KEY ix_payments_client (client_id),
        KEY ix_payments_invoice (invoice_id),
        KEY ix_payments_project (project_id),
        CONSTRAINT fk_payments_client FOREIGN KEY (client_id) REFERENCES clients (id) ON DELETE RESTRICT,
        CONSTRAINT fk_payments_project FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE SET NULL,
        CONSTRAINT fk_payments_invoice FOREIGN KEY (invoice_id) REFERENCES invoices (id) ON DELETE RESTRICT,
        CONSTRAINT fk_payments_created_by FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
      ) ${TABLE}`,

      `CREATE TABLE IF NOT EXISTS expenses (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        description VARCHAR(255) NOT NULL,
        category VARCHAR(20) NOT NULL DEFAULT 'other',
        vendor VARCHAR(160) NULL,
        amount DECIMAL(14,2) NOT NULL,
        currency CHAR(3) NOT NULL,
        method VARCHAR(20) NOT NULL DEFAULT 'bank',
        spent_on DATE NOT NULL,
        project_id INT UNSIGNED NULL,
        notes VARCHAR(500) NULL,
        created_by INT UNSIGNED NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY ix_expenses_spent_on (spent_on),
        KEY ix_expenses_category (category),
        KEY ix_expenses_project (project_id),
        CONSTRAINT fk_expenses_project FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE SET NULL,
        CONSTRAINT fk_expenses_created_by FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
      ) ${TABLE}`,

      `CREATE TABLE IF NOT EXISTS activities (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        entity VARCHAR(20) NOT NULL,
        entity_id INT UNSIGNED NOT NULL,
        kind VARCHAR(20) NOT NULL DEFAULT 'note',
        body TEXT NOT NULL,
        user_id INT UNSIGNED NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        KEY ix_activities_entity (entity, entity_id, id),
        KEY ix_activities_created (created_at),
        CONSTRAINT fk_activities_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
      ) ${TABLE}`,

      // Outbox for WhatsApp alerts: written with the request, sent afterwards, retried on failure.
      `CREATE TABLE IF NOT EXISTS notifications (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        request_id INT UNSIGNED NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        attempts INT UNSIGNED NOT NULL DEFAULT 0,
        next_attempt_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        locked_until DATETIME NULL,
        provider VARCHAR(20) NULL,
        provider_message_id VARCHAR(190) NULL,
        last_error VARCHAR(500) NULL,
        sent_at DATETIME NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        KEY ix_notifications_due (status, next_attempt_at),
        KEY ix_notifications_request (request_id),
        CONSTRAINT fk_notifications_request FOREIGN KEY (request_id) REFERENCES requests (id) ON DELETE CASCADE
      ) ${TABLE}`,
    ],
  },
  {
    id: 2,
    name: 'alert channels',
    statements: [
      // Alerts go out by WhatsApp and by email, each with its own tries. Earlier ones were all WhatsApp.
      `ALTER TABLE notifications ADD COLUMN channel VARCHAR(16) NOT NULL DEFAULT 'whatsapp' AFTER request_id`,
    ],
  },
  {
    id: 3,
    name: 'hr and permissions',
    statements: [
      // Per-user access rules stored as JSON; null inherits the role preset. Admins (role = 'owner') always have full access.
      `ALTER TABLE users ADD COLUMN permissions TEXT NULL AFTER role`,

      `CREATE TABLE IF NOT EXISTS employees (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NULL,
        name VARCHAR(160) NOT NULL,
        email VARCHAR(190) NULL,
        phone VARCHAR(40) NULL,
        job_title VARCHAR(120) NULL,
        department VARCHAR(80) NOT NULL DEFAULT 'engineering',
        employment_type VARCHAR(20) NOT NULL DEFAULT 'full_time',
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        hire_date DATE NULL,
        end_date DATE NULL,
        salary DECIMAL(14,2) NULL,
        currency CHAR(3) NOT NULL DEFAULT 'EGP',
        national_id VARCHAR(80) NULL,
        address VARCHAR(500) NULL,
        emergency_contact VARCHAR(200) NULL,
        notes TEXT NULL,
        created_by INT UNSIGNED NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_employees_user (user_id),
        KEY ix_employees_status (status),
        KEY ix_employees_department (department),
        KEY ix_employees_name (name),
        CONSTRAINT fk_employees_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL,
        CONSTRAINT fk_employees_created_by FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
      ) ${TABLE}`,

      `CREATE TABLE IF NOT EXISTS hr_attendance (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        employee_id INT UNSIGNED NOT NULL,
        work_date DATE NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'present',
        check_in VARCHAR(5) NULL,
        check_out VARCHAR(5) NULL,
        notes VARCHAR(500) NULL,
        recorded_by INT UNSIGNED NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_attendance_emp_date (employee_id, work_date),
        KEY ix_attendance_date (work_date),
        CONSTRAINT fk_attendance_employee FOREIGN KEY (employee_id) REFERENCES employees (id) ON DELETE CASCADE,
        CONSTRAINT fk_attendance_recorded_by FOREIGN KEY (recorded_by) REFERENCES users (id) ON DELETE SET NULL
      ) ${TABLE}`,

      `CREATE TABLE IF NOT EXISTS hr_leaves (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        employee_id INT UNSIGNED NOT NULL,
        kind VARCHAR(20) NOT NULL DEFAULT 'annual',
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        days DECIMAL(5,1) NOT NULL DEFAULT 1.0,
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        reason TEXT NULL,
        reviewed_by INT UNSIGNED NULL,
        reviewed_at DATETIME NULL,
        created_by INT UNSIGNED NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY ix_leaves_employee (employee_id),
        KEY ix_leaves_status_dates (status, start_date),
        CONSTRAINT fk_leaves_employee FOREIGN KEY (employee_id) REFERENCES employees (id) ON DELETE CASCADE,
        CONSTRAINT fk_leaves_reviewed_by FOREIGN KEY (reviewed_by) REFERENCES users (id) ON DELETE SET NULL,
        CONSTRAINT fk_leaves_created_by FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
      ) ${TABLE}`,
    ],
  },
];

/**
 * MySQL can't add a column "if not exists", so a migration that stopped before it was recorded finds its
 * columns and keys there on the next run. Those errors mean the step is done.
 */
const ALREADY_DONE = new Set([1060 /* ER_DUP_FIELDNAME */, 1061 /* ER_DUP_KEYNAME */]);

async function run(connection: PoolConnection, statement: string) {
  try {
    await connection.query(statement);
  } catch (error) {
    if (!ALREADY_DONE.has(Number((error as { errno?: unknown }).errno))) throw error;
  }
}

const LOCK = 'blackframe_crm_migrate';

export async function migrate(pool: Pool): Promise<void> {
  const connection = await pool.getConnection();
  try {
    await connection.query(
      `CREATE TABLE IF NOT EXISTS schema_migrations (
        id INT UNSIGNED NOT NULL PRIMARY KEY,
        name VARCHAR(80) NOT NULL,
        applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ${TABLE}`
    );

    const latest = migrations[migrations.length - 1].id;
    const applied = async () => {
      const [rows] = await connection.query<RowDataPacket[]>('SELECT id FROM schema_migrations');
      return new Set(rows.map((r) => Number(r.id)));
    };
    if ((await applied()).has(latest)) return;

    // Two processes can start at once during a deployment; only one may change tables.
    const [lock] = await connection.query<RowDataPacket[]>('SELECT GET_LOCK(?, 30) AS ok', [LOCK]);
    if (Number(lock[0]?.ok) !== 1) throw new Error('Another process is still preparing the database.');
    try {
      const done = await applied();
      for (const migration of migrations) {
        if (done.has(migration.id)) continue;
        for (const statement of migration.statements) await run(connection, statement);
        await connection.query('INSERT INTO schema_migrations (id, name) VALUES (?, ?)', [migration.id, migration.name]);
        console.log(`[crm] Database migration ${migration.id} (${migration.name}) applied`);
      }
    } finally {
      await connection.query('SELECT RELEASE_LOCK(?)', [LOCK]);
    }
  } finally {
    connection.release();
  }
}
