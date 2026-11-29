package br.com.inventech.estoque.service;

/**
 * CNPJ: tira a pontuação e confere os dígitos verificadores (módulo 11).
 * Aceita o CNPJ só com números e o alfanumérico (letras nas 12 primeiras posições, em vigor desde 2026):
 * no cálculo, cada caractere vale o código ASCII menos 48, então os números valem eles mesmos.
 */
final class Cnpj {

    private Cnpj() {
    }

    /** "12.345.678/0001-95" vira "12345678000195". Texto vazio vira null. */
    static String normalizar(String texto) {
        if (texto == null) {
            return null;
        }
        String limpo = texto.replaceAll("[^0-9A-Za-z]", "").toUpperCase();
        return limpo.isEmpty() ? null : limpo;
    }

    static boolean valido(String cnpj) {
        if (cnpj == null || !cnpj.matches("[0-9A-Z]{12}[0-9]{2}") || cnpj.chars().distinct().count() == 1) {
            return false;
        }
        return digitoVerificador(cnpj, 12) == cnpj.charAt(12) - '0'
                && digitoVerificador(cnpj, 13) == cnpj.charAt(13) - '0';
    }

    /** Pesos de 2 a 9, repetidos da direita para a esquerda. */
    private static int digitoVerificador(String cnpj, int quantidade) {
        int soma = 0;
        int peso = quantidade - 7;
        for (int i = 0; i < quantidade; i++) {
            soma += (cnpj.charAt(i) - '0') * peso;
            peso = peso == 2 ? 9 : peso - 1;
        }
        int resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    }
}
