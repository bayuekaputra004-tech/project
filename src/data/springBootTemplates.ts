export interface SpringBootFile {
  id: string;
  path: string;
  label: string;
  language: string;
  code: string;
}

export const SPRING_BOOT_FILES: SpringBootFile[] = [
  {
    id: 'pom',
    path: 'pom.xml',
    label: 'pom.xml',
    language: 'xml',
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
  <description>Portofolio Web &amp; RESTful API Spring Boot</description>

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
    id: 'app',
    path: 'src/main/java/id/cwe/portofolio/PortofolioApplication.java',
    label: 'PortofolioApplication.java',
    language: 'java',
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
    path: 'src/main/java/id/cwe/portofolio/model/Models.java',
    label: 'model/Models.java',
    language: 'java',
    code: `package id.cwe.portofolio.model;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.util.List;

public class Models {
    public record Profile(
        String nama,
        String nim,
        String programStudi,
        String institusi,
        String email,
        String githubUrl,
        String deskripsiSingkat,
        List<String> pendidikan
    ) {}

    public record Skill(
        int id,
        String nama,
        String kategori,
        int tingkat
    ) {}

    public static class Project {
        private int id;

        @NotBlank(message = "Judul proyek wajib diisi")
        private String judul;

        @NotBlank(message = "Deskripsi proyek wajib diisi")
        private String deskripsi;

        @NotBlank(message = "Teknologi wajib diisi")
        private String teknologi;

        public Project() {}

        public Project(int id, String judul, String deskripsi, String teknologi) {
            this.id = id;
            this.judul = judul;
            this.deskripsi = deskripsi;
            this.teknologi = teknologi;
        }

        public int getId() { return id; }
        public void setId(int id) { this.id = id; }
        public String getJudul() { return judul; }
        public void setJudul(String judul) { this.judul = judul; }
        public String getDeskripsi() { return deskripsi; }
        public void setDeskripsi(String deskripsi) { this.deskripsi = deskripsi; }
        public String getTeknologi() { return teknologi; }
        public void setTeknologi(String teknologi) { this.teknologi = teknologi; }
    }

    public static class ContactMessage {
        @NotBlank(message = "Nama wajib diisi")
        private String nama;

        @NotBlank(message = "Email wajib diisi")
        @Email(message = "Format email tidak valid")
        private String email;

        @NotBlank(message = "Pesan wajib diisi")
        private String pesan;

        public String getNama() { return nama; }
        public void setNama(String nama) { this.nama = nama; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPesan() { return pesan; }
        public void setPesan(String pesan) { this.pesan = pesan; }
    }
}`,
  },
  {
    id: 'service',
    path: 'src/main/java/id/cwe/portofolio/service/PortfolioService.java',
    label: 'service/PortfolioService.java',
    language: 'java',
    code: `package id.cwe.portofolio.service;

import id.cwe.portofolio.model.Models.*;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class PortfolioService {
    private final AtomicInteger projectSeq = new AtomicInteger(4);
    private final List<Project> projects = new ArrayList<>(List.of(
        new Project(1, "Sistem Grading Tandan Buah Segar", "Pencatatan mutu dan sortasi TBS kelapa sawit berbasis web.", "Spring Boot, Thymeleaf, REST API"),
        new Project(2, "Sistem Absensi Praktikum", "Manajemen kehadiran laboratorium dengan validasi formulir.", "Java 21, Spring Boot, Maven"),
        new Project(3, "Katalog Ekosistem Usaha", "Etalase digital produk pertanian dan UMKM lokal.", "HTML, CSS, REST API")
    ));
    private final List<ContactMessage> messages = new ArrayList<>();

    public Profile getProfile() {
        return new Profile(
            "Bayu Eka Putra",
            "2025.03.0014",
            "Teknologi Rekayasa Perangkat Lunak",
            "Politeknik Kelapa Sawit Citra Widya Edukasi",
            "bayu.ekaputra@contoh.id",
            "https://github.com/bayuekaputra004-tech/fortofolio-bayu-eka-putra",
            "Mahasiswa TRPL dan penggiat ekosistem usaha agrikultur.",
            List.of("D4 TRPL - Politeknik Kelapa Sawit CWE (2025 - Sekarang)")
        );
    }

    public List<Skill> getSkills() {
        return List.of(
            new Skill(1, "Java & Spring Boot", "Backend", 88),
            new Skill(2, "HTML, CSS & Responsive UI", "Frontend", 92),
            new Skill(3, "RESTful API & HTTPie", "API", 86),
            new Skill(4, "SQL & Pemodelan Data", "Database", 82),
            new Skill(5, "Git & Manajemen Proyek", "Tools", 85)
        );
    }

    public List<Project> getAllProjects() {
        return projects;
    }

    public Optional<Project> getProjectById(int id) {
        return projects.stream().filter(p -> p.getId() == id).findFirst();
    }

    public Project addProject(Project input) {
        Project created = new Project(
            projectSeq.getAndIncrement(),
            input.getJudul(),
            input.getDeskripsi(),
            input.getTeknologi()
        );
        projects.add(created);
        return created;
    }

    public Optional<Project> updateProject(int id, Project input) {
        return getProjectById(id).map(existing -> {
            existing.setJudul(input.getJudul());
            existing.setDeskripsi(input.getDeskripsi());
            existing.setTeknologi(input.getTeknologi());
            return existing;
        });
    }

    public boolean deleteProject(int id) {
        return projects.removeIf(p -> p.getId() == id);
    }

    public ContactMessage saveContact(ContactMessage message) {
        messages.add(message);
        return message;
    }
}`,
  },
  {
    id: 'page-controller',
    path: 'src/main/java/id/cwe/portofolio/controller/PageController.java',
    label: 'controller/PageController.java',
    language: 'java',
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
        model.addAttribute("projects", service.getAllProjects());
        return "index";
    }
}`,
  },
  {
    id: 'api-controller',
    path: 'src/main/java/id/cwe/portofolio/controller/ApiController.java',
    label: 'controller/ApiController.java',
    language: 'java',
    code: `package id.cwe.portofolio.controller;

import id.cwe.portofolio.model.Models.*;
import id.cwe.portofolio.service.PortfolioService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ApiController {
    private final PortfolioService service;

    public ApiController(PortfolioService service) {
        this.service = service;
    }

    @GetMapping("/profile")
    public Profile getProfile() {
        return service.getProfile();
    }

    @GetMapping("/skills")
    public List<Skill> getSkills() {
        return service.getSkills();
    }

    @GetMapping("/projects")
    public List<Project> getProjects() {
        return service.getAllProjects();
    }

    @GetMapping("/projects/{id}")
    public ResponseEntity<Project> getProject(@PathVariable int id) {
        return service.getProjectById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/projects")
    public ResponseEntity<Project> createProject(@Valid @RequestBody Project project) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.addProject(project));
    }

    @PutMapping("/projects/{id}")
    public ResponseEntity<Project> updateProject(
        @PathVariable int id,
        @Valid @RequestBody Project project
    ) {
        return service.updateProject(id, project)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/projects/{id}")
    public ResponseEntity<Void> deleteProject(@PathVariable int id) {
        return service.deleteProject(id)
            ? ResponseEntity.noContent().build()
            : ResponseEntity.notFound().build();
    }

    @PostMapping("/contact")
    public ResponseEntity<Map<String, Object>> submitContact(
        @Valid @RequestBody ContactMessage message
    ) {
        service.saveContact(message);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
            "nama", message.getNama(),
            "status", "Terkirim",
            "pesanDiterima", "Terima kasih, pesan Anda telah diterima."
        ));
    }
}`,
  },
];
