package br.com.inventech.estoque.service;

import br.com.inventech.estoque.dto.FornecedorRequest;
import br.com.inventech.estoque.dto.FornecedorResponse;
import br.com.inventech.estoque.exception.RecursoNaoEncontradoException;
import br.com.inventech.estoque.exception.RegraNegocioException;
import br.com.inventech.estoque.model.Fornecedor;
import br.com.inventech.estoque.repository.FornecedorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

/** Cadastro de fornecedores. Não há exclusão: um fornecedor fora de uso é desativado. */
@Service
public class FornecedorService {

    private static final Set<String> ESTADOS = Set.of(
            "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
            "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO");

    private final FornecedorRepository fornecedorRepository;

    public FornecedorService(FornecedorRepository fornecedorRepository) {
        this.fornecedorRepository = fornecedorRepository;
    }

    @Transactional(readOnly = true)
    public List<FornecedorResponse> listar() {
        return fornecedorRepository.findAllByOrderByNomeAsc().stream().map(FornecedorResponse::de).toList();
    }

    @Transactional(readOnly = true)
    public FornecedorResponse buscarPorId(Long id) {
        return FornecedorResponse.de(obter(id));
    }

    @Transactional
    public FornecedorResponse cadastrar(FornecedorRequest dados) {
        Fornecedor fornecedor = new Fornecedor();
        fornecedor.setCriadoEm(LocalDateTime.now());
        preencher(fornecedor, dados, null);
        return FornecedorResponse.de(fornecedorRepository.save(fornecedor));
    }

    /** Edição completa, inclusive ativar ou desativar. */
    @Transactional
    public FornecedorResponse editar(Long id, FornecedorRequest dados) {
        Fornecedor fornecedor = obter(id);
        preencher(fornecedor, dados, id);
        return FornecedorResponse.de(fornecedor);
    }

    private Fornecedor obter(Long id) {
        return fornecedorRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Fornecedor não encontrado"));
    }

    /** "id" é null no cadastro; na edição, serve para não acusar duplicado com o próprio registro. */
    private void preencher(Fornecedor fornecedor, FornecedorRequest dados, Long id) {
        String nome = dados.nome().trim();
        boolean nomeRepetido = id == null
                ? fornecedorRepository.existsByNomeIgnoreCase(nome)
                : fornecedorRepository.existsByNomeIgnoreCaseAndIdNot(nome, id);
        if (nomeRepetido) {
            throw new RegraNegocioException("Já existe um fornecedor com o nome " + nome);
        }

        String cnpj = Cnpj.normalizar(dados.cnpj());
        if (cnpj != null) {
            if (!Cnpj.valido(cnpj)) {
                throw new RegraNegocioException("CNPJ inválido: confira os números digitados");
            }
            boolean cnpjRepetido = id == null
                    ? fornecedorRepository.existsByCnpj(cnpj)
                    : fornecedorRepository.existsByCnpjAndIdNot(cnpj, id);
            if (cnpjRepetido) {
                throw new RegraNegocioException("Já existe um fornecedor com este CNPJ");
            }
        }

        String estado = texto(dados.estado());
        if (estado != null) {
            estado = estado.toUpperCase();
            if (!ESTADOS.contains(estado)) {
                throw new RegraNegocioException("Estado inválido: " + estado);
            }
        }

        fornecedor.setNome(nome);
        fornecedor.setCnpj(cnpj);
        fornecedor.setContato(texto(dados.contato()));
        fornecedor.setTelefone(texto(dados.telefone()));
        fornecedor.setEmail(texto(dados.email()));
        fornecedor.setEndereco(texto(dados.endereco()));
        fornecedor.setCidade(texto(dados.cidade()));
        fornecedor.setEstado(estado);
        fornecedor.setObservacoes(texto(dados.observacoes()));
        fornecedor.setAtivo(dados.ativo() == null || dados.ativo());
    }

    /** Campo opcional: espaços nas pontas saem e texto vazio vira null. */
    private static String texto(String valor) {
        if (valor == null) {
            return null;
        }
        String limpo = valor.trim();
        return limpo.isEmpty() ? null : limpo;
    }
}
