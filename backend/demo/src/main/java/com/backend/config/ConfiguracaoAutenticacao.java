package com.backend.config;

import com.backend.controller.ControladorAutenticacao;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class ConfiguracaoAutenticacao implements WebMvcConfigurer {
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new HandlerInterceptor() {
            @Override
            public boolean preHandle(HttpServletRequest requisicao, HttpServletResponse resposta, Object handler) {
                if (("GET".equals(requisicao.getMethod()) || "HEAD".equals(requisicao.getMethod()))
                        && requisicao.getRequestURI().equals(requisicao.getContextPath() + "/titulos")) {
                    return true;
                }
                if (ControladorAutenticacao.usuarioDaSessao(requisicao) != null) {
                    return true;
                }
                resposta.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                return false;
            }
        }).addPathPatterns("/atores/**", "/classes/**", "/clientes/**", "/diretores/**",
                "/itens/**", "/locacoes/**", "/titulos/**");
    }
}
