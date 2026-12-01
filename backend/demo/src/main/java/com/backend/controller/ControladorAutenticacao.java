package com.backend.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/autenticacao")
public class ControladorAutenticacao {
    private static final String USUARIO = "usuarioLocadora";
    private static final String ADMIN = "admin";

    public record Credenciais(String login, String senha) {}
    public record Usuario(String login) {}

    @PostMapping("/login")
    public ResponseEntity<Usuario> entrar(@RequestBody Credenciais credenciais, HttpServletRequest requisicao) {
        if (!ADMIN.equals(credenciais.login()) || !ADMIN.equals(credenciais.senha())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        HttpSession sessaoAnterior = requisicao.getSession(false);
        if (sessaoAnterior != null) {
            sessaoAnterior.invalidate();
        }
        requisicao.getSession().setAttribute(USUARIO, ADMIN);
        return ResponseEntity.ok(new Usuario(ADMIN));
    }

    @GetMapping("/sessao")
    public ResponseEntity<Usuario> sessao(HttpServletRequest requisicao) {
        String login = usuarioDaSessao(requisicao);
        if (login == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).cacheControl(CacheControl.noStore()).build();
        }
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(new Usuario(login));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> sair(HttpServletRequest requisicao) {
        HttpSession sessao = requisicao.getSession(false);
        if (sessao != null) {
            sessao.invalidate();
        }
        return ResponseEntity.noContent().build();
    }

    public static String usuarioDaSessao(HttpServletRequest requisicao) {
        HttpSession sessao = requisicao.getSession(false);
        return sessao == null ? null : (String) sessao.getAttribute(USUARIO);
    }
}
