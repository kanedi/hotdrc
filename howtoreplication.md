# 🔁 PostgreSQL Hot Standby Replication — Panduan Lengkap

> Setup **master-slave streaming replication** & monitoring pake HotDRC

---

## 📐 Arsitektur

```
┌─────────────────┐       ┌─────────────────┐       ┌──────────────────┐
│  Server A       │       │  Server B       │       │  Server/Laptop   │
│  PostgreSQL     │       │  PostgreSQL     │       │  HotDRC App      │
│  MASTER         │◀─────▶│  SLAVE          │       │  localhost:3000   │
│  192.168.1.100  │       │  192.168.1.101  │       │                  │
│  port: 5432     │       │  port: 5432     │       │  ─ query master  │
└─────────────────┘       └─────────────────┘       │  ─ query slave   │
        │                                            └──────────────────┘
        │                    Streaming Replication
        └───────────────────────────────────────────────────────────▶
              WAL (Write-Ahead Log) dikirim real-time
```

### Catatan Penting:
- **HotDRC apps BERJALAN TERPISAH** — gak perlu diinstall di server database
- Cukup di laptop/VM/server mana aja yang punya **network akses ke port 5432** master & slave
- Apps cuma **membaca** data dari system views PostgreSQL — **gak nulis** apapun ke database

---

## ⚙️ Step 1: Setup Master Server

SSH ke server yang bakal jadi **master**:

### 1a. Edit postgresql.conf

```bash
# Cari file postgresql.conf (lokasi bisa berbeda)
# Lokasi umum:
#   /etc/postgresql/16/main/postgresql.conf   (Ubuntu/Debian)
#   /var/lib/postgresql/data/postgresql.conf   (RHEL/CentOS)
#   /var/lib/pgsql/16/data/postgresql.conf

sudo nano /etc/postgresql/16/main/postgresql.conf
```

**Pastikan config ini ada (uncommented / diubah):**

```ini
# ── Replication ──────────────────────────────────
wal_level = replica                 # minimal 'replica' buat streaming
max_wal_senders = 10                # cukup sesuai jumlah slave
wal_keep_size = 1024                # MB — WAL disimpan biar slave bisa catch up
max_replication_slots = 10          # 1 slot per slave

# ── Network ──────────────────────────────────────
listen_addresses = '*'              # biar slave bisa konek dari luar (atau IP spesifik)
```

### 1b. Edit pg_hba.conf — Kasih Akses ke Slave

```bash
sudo nano /etc/postgresql/16/main/pg_hba.conf
```

**Tambahin baris ini (di bagian replication):**

```conf
# Format: host replication <username> <ip_slave>/32 md5
host replication replicator 192.168.1.101/32 md5
host replication replicator 192.168.1.102/32 md5
```

> 💡 Kalo IP slave dinamis, lo bisa pake subnet: `192.168.1.0/24`

### 1c. Bikin User Replication

```bash
sudo -u postgres psql
```

```sql
CREATE USER replicator WITH REPLICATION LOGIN PASSWORD 's3cr3t_pass';
```

> ⚠️ Password lo inget ya, bakal dipake di config slave & HotDRC

### 1d. Restart PostgreSQL

```bash
sudo systemctl restart postgresql
```

Verifikasi udah jalan:

```bash
sudo systemctl status postgresql
```

### 1e. (Opsional) Bikin Replication Slot

```sql
SELECT pg_create_physical_replication_slot('slot_slave_01');
SELECT pg_create_physical_replication_slot('slot_slave_02');
```

Cek slot:

```sql
SELECT slot_name, slot_type, active FROM pg_replication_slots;
```

---

## ⚙️ Step 2: Setup Slave Server

SSH ke server yang bakal jadi **slave** (server beda ya bro).

### 2a. Stop PostgreSQL (kalo udah jalan)

```bash
sudo systemctl stop postgresql
```

### 2b. Backup Data Master — pg_basebackup

Ini bakal **ngambil FULL snapshot** dari master (data, config, WAL — semua):

> ⚠️ **Path data directory** tergantung distro:
> - Ubuntu/Debian: `/var/lib/postgresql/16/main`
> - RHEL/CentOS: `/var/lib/pgsql/16/data`
> - Arch: `/var/lib/postgres/data`
>
> Sesuaikan path di bawah dengan sistem lo ya.

```bash
# Hapus dulu data lama (kalo ada)
sudo rm -rf /var/lib/postgresql/16/main/*

# Backup dari master
sudo -u postgres pg_basebackup -h 192.168.1.100 -D /var/lib/postgresql/16/main \
  -U replicator -P --wal-method=stream --slot=slot_slave_01
```

> 🔑 Nanti bakal diminta password `replicator`

**Penjelasan flag:**
| Flag | Fungsi |
|---|---|
| `-h` | Host/IP master |
| `-D` | Directory tujuan (data slave) |
| `-U` | User replication |
| `-P` | Progress bar |
| `--wal-method=stream` | Stream WAL selama backup biar konsisten |
| `--slot` | Pake replication slot (biar WAL gak kehapus) |

### 2c. Buat File Standby Signal

File ini ngasih tau PostgreSQL: **"Lu jadi slave ya, jangan terima write"**

```bash
sudo touch /var/lib/postgresql/16/main/standby.signal
```

### 2d. Edit postgresql.conf di Slave

```bash
sudo nano /etc/postgresql/16/main/postgresql.conf
```

**Tambah/ubah config ini:**

```ini
# ── Koneksi ke Master ──────────────────────────
primary_conninfo = 'host=192.168.1.100 port=5432 user=replicator password=s3cr3t_pass'
primary_slot_name = 'slot_slave_01'

# ── Hot Standby ────────────────────────────────
hot_standby = on                    # Slave bisa di-query (read-only)
hot_standby_feedback = on           # Biar gak konflik sama vacuum master
```

### 2e. Start PostgreSQL Slave

```bash
sudo systemctl start postgresql
```

---

## ✅ Step 3: Verifikasi Replication

### Cek dari Master:

> ⚡ Jalankan query ini di **server MASTER**

```sql
-- Lihat replication stream
SELECT pid, application_name, client_addr, state, sync_state,
       pg_wal_lsn_diff(pg_current_wal_lsn(), replay_lsn) AS lag_bytes
FROM pg_stat_replication;
```

**Hasil yang bener:**
```
 pid  | application_name |  client_addr  |  state    | sync_state | lag_bytes
------+------------------+---------------+-----------+------------+-----------
 28471| pg-slave-01      | 192.168.1.101 | streaming | async      |     24576
```

> 🔥 **Kalo `state = 'streaming'`** — SELAMAT! Replication jalan! 🎉

### Cek dari Slave:

> ⚡ Jalankan query ini di **server SLAVE**

```sql
-- Apakah ini server standby?
SELECT pg_is_in_recovery();
-- Harusnya: true

-- Posisi WAL yang udah diterima & direplay
SELECT pg_last_wal_receive_lsn(), pg_last_wal_replay_lsn();
```

---

## 🔌 Step 4: Config HotDRC Apps

Sekarang kita setup apps monitoring-nya.

### 4a. Jalanin Apps

```bash
cd /path/to/hotdrc
npm run dev
```

Buka di browser: **http://localhost:3000**

### 4b. Buka Halaman Connect

Klik **Connect DB** di sidebar, atau buka langsung `http://localhost:3000/connect`

### 4c. Isi Master Connection

| Field | Isi |
|---|---|
| **Name** | `pg-master-01` (bebas) |
| **Host** | `192.168.1.100` (IP master) |
| **Port** | `5432` |
| **Database** | `postgres` |
| **User** | `replicator` |
| **Password** | `s3cr3t_pass` |
| **SSL/TLS** | centang kalo pake SSL |

Klik **Test Connection** — harusnya sukses ✅

### 4d. Tambah Slave Connection

Klik **Add Another Slave**, isi:

| Field | Isi |
|---|---|
| **Name** | `pg-slave-01` (bebas) |
| **Host** | `192.168.1.101` (IP slave) |
| **Port** | `5432` |
| **Database** | `postgres` |
| **User** | `replicator` |
| **Password** | `s3cr3t_pass` |
| **SSL/TLS** | centang kalo pake SSL |

Klik **Test Connection** — harusnya sukses ✅

### 4e. Save Configuration

Klik **Save Configuration** — done! 🎉

---

## 🖥️ Step 5: Mulai Monitoring

Buka halaman-halaman ini:

| Halaman | URL | Yang dilihat |
|---|---|---|
| **Dashboard** | `/` | Overview: status server, lag chart, sync metrics |
| **Master** | `/master` | Detail master, replication slots |
| **Slaves** | `/slaves` | Topologi, detail tiap replica |
| **Replication** | `/replication` | WAL pipeline, lag history, streams |
| **Failover** | `/failover` | Promote slave, failover history |
| **Logs** | `/logs` | Activity logs |
| **Config** | `/config` | postgresql.conf settings |

---

## 🔄 Multi-Slave Setup

Pengen nambah slave lagi? Tinggal ulang **Step 2** di server baru:

```bash
# Di server slave baru (192.168.1.102):
sudo -u postgres pg_basebackup -h 192.168.1.100 -D /var/lib/postgresql/16/main \
  -U replicator -P --wal-method=stream --slot=slot_slave_02
sudo touch /var/lib/postgresql/16/main/standby.signal
```

> 💡 Jangan lupa bikin slot dulu di master: `SELECT pg_create_physical_replication_slot('slot_slave_02');`

Kemudian di HotDRC → `/connect` → tambah slave baru → **Save**.

---

## 🚨 Failover — Promote Slave ke Master

Kalo master mati, lo bisa **promote slave jadi master baru**:

### Lewat HotDRC UI:
1. Buka **Failover** (`/failover`)
2. Pilih slave yang mau dipromote
3. Klik **Promote** → **Confirm Promote**
4. Apps bakal jalanin `SELECT pg_promote()` di slave

### Manual via CLI:
```bash
# Di server slave:
sudo -u postgres psql -c "SELECT pg_promote();"

# Atau pake pg_ctl (kalo di server sama)
pg_ctl promote -D /var/lib/postgresql/16/main
```

### Setelah Promote:
1. Slave jadi **master baru** — bisa write
2. Master lama (kalo idup) jadi **orphan** — perlu disetup ulang sebagai slave
3. Update `primary_conninfo` di master lama指向 master baru
4. Update config di HotDRC → swap master & slave

**Reconfigure old master jadi standby baru:**
```bash
# Di server bekas master:
sudo systemctl stop postgresql

# Buat standby signal
sudo touch /var/lib/postgresql/16/main/standby.signal

# Edit postgresql.conf — arahin primary_conninfo ke new master
# primary_conninfo = 'host=192.168.1.101 port=5432 user=replicator password=s3cr3t_pass'
# primary_slot_name = 'slot_baru'

sudo systemctl start postgresql

# Verifikasi
sudo -u postgres psql -c "SELECT pg_is_in_recovery();"
# Harusnya: true
```

---

## 📊 Query Monitoring Penting

Query-query yang dipake HotDRC buat monitoring:

```sql
-- ── Master ──────────────────────────────────────
-- Replication streams
SELECT * FROM pg_stat_replication;

-- Replication slots
SELECT * FROM pg_replication_slots;

-- WAL position
SELECT pg_current_wal_lsn();

-- Database size
SELECT pg_database_size('postgres');

-- ── Slave ───────────────────────────────────────
-- Apakah ini standby?
SELECT pg_is_in_recovery();

-- WAL receiver status
SELECT * FROM pg_stat_wal_receiver;

-- Lag (di slave)
SELECT pg_wal_lsn_diff(pg_last_wal_receive_lsn(), pg_last_wal_replay_lsn());
```

---

## ⚡ Troubleshooting

### ❌ `pg_basebackup` gagal — "no pg_hba.conf entry"

**Sebab:** pg_hba.conf di master belum dikasih akses buat IP slave.

**Fix:**
```bash
# Di master, edit pg_hba.conf
host replication replicator 192.168.1.101/32 md5
# Lalu reload
sudo systemctl reload postgresql
```

### ❌ Slave `state = 'catchup'` bukan 'streaming'

**Sebab:** Slave lagi ngejar ketertinggalan WAL (wajar kalo baru pertama connect atau mati lama).

**Tunggu aja** beberapa menit. Cek lagi pake:
```sql
SELECT pg_wal_lsn_diff(pg_current_wal_lsn(), replay_lsn) AS lag_bytes;
```
Kalo lag_bytes makin kecil — berarti lagi catch up.

### ❌ "replication slot" error

**Sebab:** Slot gak ada atau namanya salah.

**Fix:**
```sql
-- Cek slot yang ada
SELECT slot_name, active FROM pg_replication_slots;

-- Kalo kosong, bikin baru
SELECT pg_create_physical_replication_slot('slot_slave_01');
```

### ❌ WAL keep_size kurang — slave ketinggalan jauh

**Sebab:** Slave mati lama, WAL yang diperlukan udah kehapus.

**Fix:** Naikin `wal_keep_size` di master, restart, terus ulang `pg_basebackup` di slave.

### ❌ Firewall blocking port 5432

**Cek:**
```bash
# Dari server slave, tes koneksi ke master
telnet 192.168.1.100 5432

# Kalo gagal, cek firewall di master:
sudo ufw status          # Ubuntu
sudo firewall-cmd --list-all  # CentOS/RHEL
```

**Fix:** Allow port 5432:
```bash
sudo ufw allow 5432/tcp
```

---

## 🧠 Arsitektur Lengkap

```
                          ┌─────────────────────┐
                          │   HotDRC App         │
                          │   localhost:3000     │
                          │                     │
                          │  ┌───────────────┐  │
                          │  │   Sidebar      │  │
                          │  │  ┌───────────┐ │  │
                          │  │  │ Dashboard │ │  │
                          │  │  │ Master    │ │  │
                          │  │  │ Slaves    │ │  │
                          │  │  │ Replicat  │ │  │
                          │  │  │ Failover  │ │  │
                          │  │  │ Logs      │ │  │
                          │  │  │ Config    │ │  │
                          │  │  │ Connect DB│ │  │
                          │  │  └───────────┘ │  │
                          │  └────────────────┘  │
                          └────────┬─────────────┘
                                   │
                                   ▼
                          ┌─────────────────────┐
                          │   API Routes         │
                          │   (Next.js Server)   │
                          │                      │
                          │  /api/dashboard      │
                          │  /api/master         │
                          │  /api/slaves         │
                          │  /api/replication    │
                          │  /api/failover       │
                          │  /api/config         │
                          └────────┬─────────────┘
                                   │
                    ┌──────────────┼──────────────┐
                    │              │              │
                    ▼              ▼              ▼
          ┌─────────────────┐  ┌─────────────────┐
          │ PostgreSQL       │  │ PostgreSQL       │
          │ MASTER           │  │ SLAVE            │
          │ 192.168.1.100    │  │ 192.168.1.101    │
          │                  │  │                  │
          │ pg_stat_         │  │ pg_is_in_        │
          │   replication    │  │   recovery()     │
          │ pg_replication_  │  │ pg_stat_wal_     │
          │   slots          │  │   receiver       │
          │ pg_current_wal_  │  │ pg_last_wal_     │
          │   lsn()          │  │   replay_lsn()   │
          └─────────────────┘  └─────────────────┘
                    │                    ▲
                    └────────────────────┘
                        WAL Streaming
                     (real-time, async/sync)
```

---

## 🐘 PostgreSQL Version Support

| Version | Streaming Replication | HotDRC Support |
|---------|----------------------|----------------|
| 16 | ✅ Full | ✅ Tested |
| 15 | ✅ Full | ✅ Compatible |
| 14 | ✅ Full | ✅ Compatible |
| 13 | ✅ Full | ✅ Compatible |
| 12 | ✅ Full | ✅ Compatible |
| 9.6+ | ✅ Basic | ⚠️ Limited (beberapa query beda) |

---

## 🔐 Security Best Practices

1. **Ganti password** `replicator` — jangan pake password lemah
2. **Gunakan SSL** — centang SSL di config HotDRC & tambah `sslmode=require` di `primary_conninfo`
3. **Restrict IP** di `pg_hba.conf` — jangan pake `0.0.0.0/0`
4. **Firewall** — cuma buka port 5432 buat IP yang perlu aja
5. **Jangan jalanin** HotDRC di server production kalo gak perlu — cukup di laptop monitoring
6. **Config password** di `.hotdrc/connections.json` — file ini udah di `.gitignore` (aman dari commit)
