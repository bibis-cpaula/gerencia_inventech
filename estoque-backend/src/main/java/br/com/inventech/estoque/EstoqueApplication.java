package br.com.inventech.estoque;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

import java.util.TimeZone;

// Sem o usuário padrão do Spring Security: o login usa a tabela "usuario" (ver o pacote seguranca)
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class EstoqueApplication {

    public static void main(String[] args) {
        // Datas das movimentações sempre no horário de Brasília, mesmo se o servidor estiver em outro fuso
        TimeZone.setDefault(TimeZone.getTimeZone("America/Sao_Paulo"));
        SpringApplication.run(EstoqueApplication.class, args);
    }
}
