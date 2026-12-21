export interface SpringBootFile {
  id: string;
  group: 'Konfigurasi' | 'Model & Validasi' | 'Service' | 'Controller' | 'View & Panduan';
  path: string;
  filename: string;
  label: string;
  language: 'xml' | 'java' | 'properties' | 'html' | 'markdown';
  summary: string;
  code: string;
}

export const SPRING_BOOT_TREE = `bayu-portofolio/
├── pom.xml
├── README.md
└── src/main/
    ├── java/id/cwe/portofolio/
    │   ├── PortofolioApplication.java
    │   ├── model/
    │   │   └── Models.java
    │   ├── exception/
    │   │   └── GlobalExceptionHandler.java
    │   ├── service/
    │   │   └── PortfolioService.java
    │   └── controller/
    │       ├── PageController.java
    │       └── ApiController.java
    └── resources/
        ├── application.properties
        └── templates/
            └── index.html`;

export const SPRING_BOOT_FILES: SpringBootFile[] = [
  {
    id: 'pom',
    group: 'Konfigurasi',
    path: 'pom.xml',
    filename: 'pom.xml',
    label: 'pom.xml',
    language: 'xml',
    summary: 'Konfigurasi Maven dengan Java 21, Spring Boot 3.4, Web, Thymeleaf, dan Jakarta Validation.',
    code: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
  <modelVersion>4.0.0</modelVersion>
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.4.0</version>
    <relativePath/>
  </parent>

  <groupId>id.cwe.portofolio</groupId>
  <artifactId>bayu-portofolio</artifactId>
  <version>1.0.0</version>
  <name>bayu-portofolio</name>
  <description>Portofolio Web MVC &amp; RESTful API Spring Boot - Bayu Eka Putra (TRPL CWE)</description>

  <properties>
    <java.version>21</java.version>
  </properties>

  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-thymeleaf</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-test</artifactId>
      <scope>test</scope>
    </dependency>
  </dependencies>

  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
    </plugins>
  </build>
</project>`,
  },
  {
    id: 'properties',
    group: 'Konfigurasi',
    path: 'src/main/resources/application.properties',
    filename: 'application.properties',
    label: 'application.properties',
    language: 'properties',
    summary: 'Pengaturan port server lokal, encoding UTF-8, dan mode pengembangan Thymeleaf.',
    code: `spring.application.name=bayu-portofolio
server.port=8080

# Encoding karakter Indonesia & simbol
server.servlet.encoding.charset=UTF-8
server.servlet.encoding.force=true

# Nonaktifkan cache template saat pengembangan
spring.thymeleaf.cache=false
spring.thymeleaf.encoding=UTF-8

# Format respons JSON yang rapi dan mudah dibaca saat pengujian HTTPie
spring.jackson.serialization.indent-output=true
spring.jackson.default-property-inclusion=non_null

# Jangan bocorkan stack trace ke klien
server.error.include-stacktrace=never`,
  },
  {
    id: 'app',
    group: 'Konfigurasi',
    path: 'src/main/java/id/cwe/portofolio/PortofolioApplication.java',
    filename: 'PortofolioApplication.java',
    label: 'PortofolioApplication.java',
    language: 'java',
    summary: 'Titik masuk utama aplikasi Spring Boot.',
    code: `package id.cwe.portofolio;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class PortofolioApplication {
    public static void main(String[] args) {
        SpringApplication.run(PortofolioApplication.class, args);
    }
}`,
  },
  {
    id: 'models',
    group: 'Model & Validasi',
    path: 'src/main/java/id/cwe/portofolio/model/Models.java',
    filename: 'Models.java',
    label: 'model/Models.java',
    language: 'java',
    summary: 'Definisi Java 21 record & kelas DTO lengkap dengan anotasi validasi Jakarta.',
    code: `package id.cwe.portofolio.model;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;

public final class Models {
    private Models() {}

    public record Profile(
        String nama,
        String nim,
        String programStudi,
        String institusi,
        String semester,
        String lokasi,
        String email,
        String telepon,
        String whatsapp,
        String githubUrl,
        String deskripsiSingkat,
        List<String> pendidikan,
        List<String> fokusSaatIni
    ) {}

    public record Skill(
        int id,
        String nama,
        String kategori,
        int tingkat,
        String keterangan
    ) {}

    public static class Project {
        private int id;

        @NotBlank(message = "Judul proyek wajib diisi.")
        @Size(max = 120, message = "Judul proyek maksimal 120 karakter.")
        private String judul;

        @NotBlank(message = "Deskripsi proyek wajib diisi.")
        @Size(max = 1000, message = "Deskripsi proyek maksimal 1000 karakter.")
        private String deskripsi;

        @NotBlank(message = "Teknologi yang dipakai wajib diisi.")
        @Size(max = 200, message = "Teknologi maksimal 200 karakter.")
        private String teknologi;

        private String kategori = "Sistem Web";
        private String tahun = "2026";
        private String peran = "Pengembang Utama";
        private String status = "Dalam Pengembangan";
        private String tautan;

        public Project() {}

        public Project(
            int id,
            String judul,
            String deskripsi,
            String teknologi,
            String kategori,
            String tahun,
            String peran,
            String status,
            String tautan
        ) {
            this.id = id;
            this.judul = judul;
            this.deskripsi = deskripsi;
            this.teknologi = teknologi;
            this.kategori = kategori;
            this.tahun = tahun;
            this.peran = peran;
            this.status = status;
            this.tautan = tautan;
        }

        public int getId() { return id; }
        public void setId(int id) { this.id = id; }
        public String getJudul() { return judul; }
        public void setJudul(String judul) { this.judul = judul; }
        public String getDeskripsi() { return deskripsi; }
        public void setDeskripsi(String deskripsi) { this.deskripsi = deskripsi; }
        public String getTeknologi() { return teknologi; }
        public void setTeknologi(String teknologi) { this.teknologi = teknologi; }
        public String getKategori() { return kategori; }
        public void setKategori(String kategori) { this.kategori = kategori; }
        public String getTahun() { return tahun; }
        public void setTahun(String tahun) { this.tahun = tahun; }
        public String getPeran() { return peran; }
        public void setPeran(String peran) { this.peran = peran; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getTautan() { return tautan; }
        public void setTautan(String tautan) { this.tautan = tautan; }
    }

    public static class ContactMessage {
        private int id;

        @NotBlank(message = "Nama wajib diisi.")
        @Size(max = 100, message = "Nama maksimal 100 karakter.")
        private String nama;

        @NotBlank(message = "Email wajib diisi.")
        @Email(message = "Format alamat email tidak valid.")
        @Size(max = 150, message = "Email maksimal 150 karakter.")
        private String email;

        @NotBlank(message = "Pesan wajib diisi.")
        @Size(max = 2000, message = "Pesan maksimal 2000 karakter.")
        private String pesan;

        private Instant waktu;

        public int getId() { return id; }
        public void setId(int id) { this.id = id; }
        public String getNama() { return nama; }
        public void setNama(String nama) { this.nama = nama; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPesan() { return pesan; }
        public void setPesan(String pesan) { this.pesan = pesan; }
        public Instant getWaktu() { return waktu; }
        public void setWaktu(Instant waktu) { this.waktu = waktu; }
    }

    public record ContactResponse(
        int id,
        String nama,
        String status,
        String pesanDiterima,
        String waktu
    ) {}
}`,
  },
  {
    id: 'exception',
    group: 'Model & Validasi',
    path: 'src/main/java/id/cwe/portofolio/exception/GlobalExceptionHandler.java',
    filename: 'GlobalExceptionHandler.java',
    label: 'exception/GlobalExceptionHandler.java',
    language: 'java',
    summary: 'Penanganan error JSON terpusat untuk kode status 400 (validasi gagal & JSON rusak) dan 404.',
    code: `package id.cwe.portofolio.exception;

import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> detail = new LinkedHashMap<>();
        for (FieldError err : ex.getBindingResult().getFieldErrors()) {
            detail.putIfAbsent(err.getField(), err.getDefaultMessage());
        }

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", 400);
        body.put("error", "Bad Request");
        body.put("pesan", "Validasi data gagal. Periksa kembali kolom yang wajib diisi.");
        body.put("detail", detail);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> handleInvalidJson() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", 400);
        body.put("error", "Bad Request");
        body.put("pesan", "Format JSON tidak valid. Periksa kembali isi body permintaan Anda.");
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, Object>> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", 404);
        body.put("error", "Not Found");
        body.put("pesan", "Parameter '" + ex.getName() + "' tidak valid.");
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(body);
    }
}`,
  },
  {
    id: 'service',
    group: 'Service',
    path: 'src/main/java/id/cwe/portofolio/service/PortfolioService.java',
    filename: 'PortfolioService.java',
    label: 'service/PortfolioService.java',
    language: 'java',
    summary: 'Lapisan logika bisnis & penyimpanan in-memory thread-safe berisi data asli Bayu Eka Putra.',
    code: `package id.cwe.portofolio.service;

import id.cwe.portofolio.model.Models.*;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.stereotype.Service;

@Service
public class PortfolioService {
    private final AtomicInteger projectSeq = new AtomicInteger(5);
    private final AtomicInteger contactSeq = new AtomicInteger(1);

    private final List<Project> projects = new CopyOnWriteArrayList<>(List.of(
        new Project(
            1,
            "SIGAP CWE — Sistem Pengelolaan & Pengambilan Seragam",
            "Sistem pengelolaan dan pengambilan seragam di Politeknik Kelapa Sawit Citra Widya Edukasi.",
            "GitHub Repository, Web Development, REST API",
            "Sistem Web",
            "2026",
            "Pengembang Utama",
            "Dalam Pengembangan",
            "https://github.com/bayuekaputra004-tech/sigap-cwe"
        ),
        new Project(
            2,
            "Mimi Joki",
            "Platform jasa akademik & skripsi (BAB 1–6), olah data SPSS, slide PPT, sitasi Mendeley/Zotero.",
            "GitHub Repository, Web Platform, Layanan Digital",
            "Usaha & UMKM",
            "2026",
            "Founder & Owner",
            "Dalam Pengembangan",
            "https://github.com/bayuekaputra004-tech/mimi-joki"
        ),
        new Project(
            3,
            "Project — Repositori Utama & Ekosistem Digital",
            "Repositori utama ekosistem Radenmas Korporation untuk pengembangan web dan produk digital.",
            "GitHub Repository, Spring Boot, Web UI",
            "Sistem Web",
            "2026",
            "Pengembang Utama",
            "Dalam Pengembangan",
            "https://github.com/bayuekaputra004-tech/project"
        ),
        new Project(
            4,
            "REST API Portofolio & Pengujian HTTPie",
            "Layanan RESTful API portofolio untuk profil, keahlian, CRUD proyek, dan formulir kontak.",
            "Spring Boot, @RestController, HTTPie",
            "REST API",
            "2026",
            "Backend Developer",
            "Dalam Pengembangan",
            "https://github.com/bayuekaputra004-tech/project"
        )
    ));

    private final List<ContactMessage> messages = new CopyOnWriteArrayList<>();

    public Profile getProfile() {
        return new Profile(
            "Bayu Eka Putra",
            "202515015",
            "Teknologi Rekayasa Perangkat Lunak",
            "Politeknik Kelapa Sawit Citra Widya Edukasi",
            "Semester 3",
            "Bekasi, Jawa Barat",
            "bayuekaputra004@gmail.com",
            "082260067190",
            "083193773209",
            "https://github.com/bayuekaputra004-tech/project",
            "Anak ke-2 di keluarga, mahasiswa D4 TRPL sekaligus wirausahawan. Berfokus mengembangkan Mimi Joki, Mie Petir & produk digital, serta kebun kelapa sawit pribadi 10 hektar.",
            List.of(
                "D4 TRPL - Politeknik Kelapa Sawit Citra Widya Edukasi",
                "S1 Farmasi - Politeknik Piksi Ganesha Bandung",
                "SMK Abdurrab Pekanbaru",
                "SMP Negeri 2 Kempas",
                "SDN 025 Harapan Jaya",
                "PAUD Terpadu Pandan Wangi"
            ),
            List.of(
                "Owner Mimi Joki (layanan tugas akademik & skripsi)",
                "Kuliah D4 Teknologi Rekayasa Perangkat Lunak (TRPL)",
                "Penjualan Mie Petir & produk digital",
                "Pengelolaan kebun kelapa sawit pribadi (10 hektar)"
            )
        );
    }

    public List<Skill> getSkills() {
        return List.of(
            new Skill(1, "Java & Spring Boot", "Backend", 88,
                "Pembuatan controller MVC, RESTful API, validasi request, dan struktur service berlapis."),
            new Skill(2, "HTML, CSS & Responsive UI", "Frontend", 92,
                "Penyusunan antarmuka portofolio dan dashboard yang rapi serta nyaman di perangkat seluler."),
            new Skill(3, "RESTful API & Pengujian HTTPie", "API & Pengujian", 86,
                "Perancangan CRUD lengkap dan pengujian endpoint dengan kode status HTTP tepat."),
            new Skill(4, "Basis Data SQL & Pemodelan Data", "Database", 82,
                "Perancangan tabel terstruktur, relasi entitas, serta pengolahan kueri MySQL/H2."),
            new Skill(5, "TypeScript & React", "Frontend", 80,
                "Antarmuka interaktif berbasis komponen dengan integrasi JSON dari REST API."),
            new Skill(6, "Git & Manajemen Ekosistem Usaha", "Kolaborasi & Bisnis", 85,
                "Alur kerja GitHub, dokumentasi README, serta pengelolaan operasional UMKM.")
        );
    }

    public List<Project> getAllProjects(String kategori) {
        if (kategori == null || kategori.isBlank() || kategori.equalsIgnoreCase("semua")) {
            return List.copyOf(projects);
        }
        return projects.stream()
            .filter(p -> p.getKategori() != null && p.getKategori().equalsIgnoreCase(kategori.trim()))
            .toList();
    }

    public Optional<Project> getProjectById(int id) {
        return projects.stream().filter(p -> p.getId() == id).findFirst();
    }

    public Project addProject(Project input) {
        Project created = new Project(
            projectSeq.getAndIncrement(),
            input.getJudul().trim(),
            input.getDeskripsi().trim(),
            input.getTeknologi().trim(),
            defaultIfBlank(input.getKategori(), "Sistem Web"),
            defaultIfBlank(input.getTahun(), "2026"),
            defaultIfBlank(input.getPeran(), "Pengembang Utama"),
            defaultIfBlank(input.getStatus(), "Aktif"),
            input.getTautan()
        );
        projects.add(created);
        return created;
    }

    public Optional<Project> updateProject(int id, Project input) {
        return getProjectById(id).map(existing -> {
            existing.setJudul(input.getJudul().trim());
            existing.setDeskripsi(input.getDeskripsi().trim());
            existing.setTeknologi(input.getTeknologi().trim());
            existing.setKategori(defaultIfBlank(input.getKategori(), existing.getKategori()));
            existing.setTahun(defaultIfBlank(input.getTahun(), existing.getTahun()));
            existing.setPeran(defaultIfBlank(input.getPeran(), existing.getPeran()));
            existing.setStatus(defaultIfBlank(input.getStatus(), existing.getStatus()));
            if (input.getTautan() != null && !input.getTautan().isBlank()) {
                existing.setTautan(input.getTautan().trim());
            }
            return existing;
        });
    }

    public boolean deleteProject(int id) {
        return projects.removeIf(p -> p.getId() == id);
    }

    public ContactResponse saveContact(ContactMessage message) {
        int id = contactSeq.getAndIncrement();
        Instant now = Instant.now();
        message.setId(id);
        message.setWaktu(now);
        messages.add(message);

        return new ContactResponse(
            id,
            message.getNama().trim(),
            "Terkirim",
            "Terima kasih, pesan Anda telah diterima oleh sistem.",
            now.toString()
        );
    }

    private String defaultIfBlank(String value, String fallback) {
        return (value == null || value.isBlank()) ? fallback : value.trim();
    }
}`,
  },
  {
    id: 'page-controller',
    group: 'Controller',
    path: 'src/main/java/id/cwe/portofolio/controller/PageController.java',
    filename: 'PageController.java',
    label: 'controller/PageController.java',
    language: 'java',
    summary: 'Controller Spring MVC untuk merender halaman utama portofolio melalui Thymeleaf.',
    code: `package id.cwe.portofolio.controller;

import id.cwe.portofolio.service.PortfolioService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class PageController {
    private final PortfolioService service;

    public PageController(PortfolioService service) {
        this.service = service;
    }

    @GetMapping("/")
    public String home(Model model) {
        model.addAttribute("profile", service.getProfile());
        model.addAttribute("skills", service.getSkills());
        model.addAttribute("projects", service.getAllProjects(null));
        return "index";
    }
}`,
  },
  {
    id: 'api-controller',
    group: 'Controller',
    path: 'src/main/java/id/cwe/portofolio/controller/ApiController.java',
    filename: 'ApiController.java',
    label: 'controller/ApiController.java',
    language: 'java',
    summary: 'REST Controller lengkap (/api/profile, /skills, CRUD /projects dengan filter ?kategori=, dan /contact).',
    code: `package id.cwe.portofolio.controller;

import id.cwe.portofolio.model.Models.*;
import id.cwe.portofolio.service.PortfolioService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class ApiController {
    private final PortfolioService service;

    public ApiController(PortfolioService service) {
        this.service = service;
    }

    @GetMapping("/profile")
    public ResponseEntity<Profile> getProfile() {
        return ResponseEntity.ok(service.getProfile());
    }

    @GetMapping("/skills")
    public ResponseEntity<List<Skill>> getSkills() {
        return ResponseEntity.ok(service.getSkills());
    }

    @GetMapping("/projects")
    public ResponseEntity<List<Project>> getProjects(
        @RequestParam(required = false) String kategori
    ) {
        return ResponseEntity.ok(service.getAllProjects(kategori));
    }

    @GetMapping("/projects/{id}")
    public ResponseEntity<?> getProject(@PathVariable int id) {
        return service.getProjectById(id)
            .<ResponseEntity<?>>map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(
                "status", 404,
                "error", "Not Found",
                "pesan", "Proyek dengan id " + id + " tidak ditemukan."
            )));
    }

    @PostMapping("/projects")
    public ResponseEntity<Project> createProject(@Valid @RequestBody Project project) {
        Project created = service.addProject(project);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/projects/{id}")
    public ResponseEntity<?> updateProject(
        @PathVariable int id,
        @Valid @RequestBody Project project
    ) {
        return service.updateProject(id, project)
            .<ResponseEntity<?>>map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(
                "status", 404,
                "error", "Not Found",
                "pesan", "Proyek dengan id " + id + " tidak ditemukan."
            )));
    }

    @DeleteMapping("/projects/{id}")
    public ResponseEntity<?> deleteProject(@PathVariable int id) {
        if (!service.deleteProject(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(
                "status", 404,
                "error", "Not Found",
                "pesan", "Proyek dengan id " + id + " tidak ditemukan."
            ));
        }
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/contact")
    public ResponseEntity<ContactResponse> submitContact(
        @Valid @RequestBody ContactMessage message
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.saveContact(message));
    }
}`,
  },
  {
    id: 'thymeleaf-index',
    group: 'View & Panduan',
    path: 'src/main/resources/templates/index.html',
    filename: 'index.html',
    label: 'templates/index.html',
    language: 'html',
    summary: 'Template Thymeleaf minimal untuk memverifikasi rendering halaman MVC dari PageController.',
    code: `<!DOCTYPE html>
<html lang="id" xmlns:th="http://www.thymeleaf.org">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title th:text="\${profile.nama} + ' — Portofolio TRPL'">Portofolio</title>
</head>
<body>
  <header>
    <h1 th:text="\${profile.nama}">Bayu Eka Putra</h1>
    <p th:text="\${profile.programStudi} + ' · ' + \${profile.institusi}">TRPL</p>
    <p th:text="'NIM: ' + \${profile.nim} + ' · ' + \${profile.lokasi}">NIM</p>
    <p th:text="\${profile.deskripsiSingkat}">Deskripsi</p>
  </header>

  <section id="keahlian">
    <h2>Keahlian</h2>
    <ul>
      <li th:each="skill : \${skills}">
        <strong th:text="\${skill.nama}">Java</strong>
        (<span th:text="\${skill.kategori}">Backend</span>) —
        <span th:text="\${skill.tingkat} + '%'">88%</span>
      </li>
    </ul>
  </section>

  <section id="proyek">
    <h2>Proyek</h2>
    <article th:each="project : \${projects}">
      <h3 th:text="\${project.judul}">Judul Proyek</h3>
      <p th:text="\${project.deskripsi}">Deskripsi proyek</p>
      <small th:text="\${project.teknologi} + ' · ' + \${project.tahun}">Teknologi</small>
    </article>
  </section>
</body>
</html>`,
  },
  {
    id: 'readme',
    group: 'View & Panduan',
    path: 'README.md',
    filename: 'README.md',
    label: 'README.md',
    language: 'markdown',
    summary: 'Panduan menjalankan server Maven Spring Boot dan daftar perintah pengujian HTTPie wajib.',
    code: `# Portofolio Web & RESTful API — Bayu Eka Putra

Proyek Java 21 Spring Boot (Spring MVC + Thymeleaf + REST API) untuk mata kuliah **Pemrograman Terapan**, Program Studi D4 Teknologi Rekayasa Perangkat Lunak, Politeknik Kelapa Sawit Citra Widya Edukasi.

## Menjalankan Proyek
\`\`\`bash
mvn spring-boot:run
\`\`\`
Akses halaman web di \`http://localhost:8080/\`.

## Daftar Pengujian HTTPie Wajib
\`\`\`bash
# 1. Profil (200 OK)
http GET :8080/api/profile

# 2. Keahlian (200 OK)
http GET :8080/api/skills

# 3. Semua proyek & filter kategori (200 OK)
http GET :8080/api/projects
http GET ":8080/api/projects?kategori=REST API"

# 4. Detail proyek ada (200 OK) & tidak ada (404 Not Found)
http GET :8080/api/projects/1
http GET :8080/api/projects/999

# 5. Tambah proyek valid (201 Created) & tidak valid (400 Bad Request)
http POST :8080/api/projects judul="Sistem Absensi" deskripsi="Absensi berbasis web" teknologi="Spring Boot"
http POST :8080/api/projects judul="" deskripsi="" teknologi=""

# 6. Ubah proyek (200 OK) & hapus proyek (204 No Content)
http PUT :8080/api/projects/5 judul="Sistem Absensi v2" deskripsi="Pembaruan fitur rekap" teknologi="Java 21, Spring Boot"
http DELETE :8080/api/projects/5

# 7. Formulir kontak valid (201 Created) & tidak valid (400 Bad Request)
http POST :8080/api/contact nama="Budi Santoso" email="budi@example.com" pesan="Halo Bayu"
http POST :8080/api/contact nama="" email="salah" pesan=""
\`\`\``,
  },
];
