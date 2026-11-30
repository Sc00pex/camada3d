package br.com.camada3d.controller;

import io.swagger.v3.oas.annotations.Hidden;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
@Hidden
public class SpaController {

    @GetMapping({
        "/",
        "/login",
        "/cadastro",
        "/encomendas",
        "/encomendas/nova",
        "/encomendas/{id:\\d+}",
        "/encomendas/{id:\\d+}/editar",
        "/clientes",
    })
    public String app() {
        return "forward:/index.html";
    }
}
