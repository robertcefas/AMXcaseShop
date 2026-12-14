package br.com.amxcase.catalogo.categoria;

import br.com.amxcase.catalogo.categoria.dto.CategoriaRequest;
import br.com.amxcase.catalogo.categoria.dto.CategoriaResponse;
import br.com.amxcase.shared.exception.BusinessException;
import br.com.amxcase.shared.exception.NotFoundException;
import br.com.amxcase.shared.util.SlugUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;

    public CategoriaService(CategoriaRepository categoriaRepository) {
        this.categoriaRepository = categoriaRepository;
    }

    public List<CategoriaResponse> listarAtivas() {
        return categoriaRepository.findByAtivaTrueOrderByNomeAsc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public CategoriaResponse criar(CategoriaRequest request) {
        String slug = SlugUtil.toSlug(request.nome());
        if (categoriaRepository.existsBySlug(slug)) {
            throw new BusinessException("Já existe uma categoria com esse nome/slug");
        }

        Categoria categoria = new Categoria();
        categoria.setNome(request.nome().trim());
        categoria.setSlug(slug);
        categoria.setDescricao(request.descricao());
        categoria.setImagemUrl(request.imagemUrl());
        categoria.setAtiva(request.ativa() == null || request.ativa());

        return toResponse(categoriaRepository.save(categoria));
    }

    @Transactional
    public CategoriaResponse atualizar(Long id, CategoriaRequest request) {
        Categoria categoria = categoriaRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Categoria não encontrada"));

        String novoSlug = SlugUtil.toSlug(request.nome());
        if (!novoSlug.equals(categoria.getSlug()) && categoriaRepository.existsBySlug(novoSlug)) {
            throw new BusinessException("Já existe outra categoria com esse nome/slug");
        }

        categoria.setNome(request.nome().trim());
        categoria.setSlug(novoSlug);
        categoria.setDescricao(request.descricao());
        categoria.setImagemUrl(request.imagemUrl());
        if (request.ativa() != null) {
            categoria.setAtiva(request.ativa());
        }

        return toResponse(categoriaRepository.save(categoria));
    }

    @Transactional
    public void desativar(Long id) {
        Categoria categoria = categoriaRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Categoria não encontrada"));
        categoria.setAtiva(false);
        categoriaRepository.save(categoria);
    }

    private CategoriaResponse toResponse(Categoria c) {
        return new CategoriaResponse(
                c.getId(),
                c.getNome(),
                c.getSlug(),
                c.getDescricao(),
                c.getImagemUrl(),
                c.isAtiva()
        );
    }
}
