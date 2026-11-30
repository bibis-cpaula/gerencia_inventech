package br.com.inventech.estoque.dto;

import br.com.inventech.estoque.model.Fornecedor;

import java.time.LocalDateTime;

public record FornecedorResponse(
        Long id,
        String nome,
        String cnpj,
        String contato,
        String telefone,
        String email,
        String endereco,
        String cidade,
        String estado,
        String observacoes,
        boolean ativo,
        LocalDateTime criadoEm
) {
    public static FornecedorResponse de(Fornecedor f) {
        return new FornecedorResponse(
                f.getId(), f.getNome(), f.getCnpj(), f.getContato(), f.getTelefone(), f.getEmail(),
                f.getEndereco(), f.getCidade(), f.getEstado(), f.getObservacoes(), f.isAtivo(), f.getCriadoEm());
    }
}
