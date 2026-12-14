package br.com.amxcase.cliente;

import br.com.amxcase.cliente.dto.*;
import br.com.amxcase.security.JwtService;
import br.com.amxcase.shared.exception.BusinessException;
import br.com.amxcase.shared.exception.NotFoundException;
import br.com.amxcase.shared.exception.UnauthorizedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class ClienteService {

    private final ClienteRepository clienteRepository;
    private final EnderecoRepository enderecoRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public ClienteService(
            ClienteRepository clienteRepository,
            EnderecoRepository enderecoRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.clienteRepository = clienteRepository;
        this.enderecoRepository = enderecoRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse registrar(RegisterRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (clienteRepository.existsByEmail(email)) {
            throw new BusinessException("Já existe uma conta cadastrada com este e-mail");
        }

        String cpf = blankToNull(request.cpf());
        if (cpf != null && clienteRepository.existsByCpf(cpf)) {
            throw new BusinessException("Já existe uma conta cadastrada com este CPF");
        }

        Cliente cliente = new Cliente();
        cliente.setNome(request.nome().trim());
        cliente.setEmail(email);
        cliente.setSenhaHash(passwordEncoder.encode(request.senha()));
        cliente.setCpf(cpf);
        cliente.setTelefone(blankToNull(request.telefone()));
        cliente.setPerfil("CLIENTE");
        cliente.setAtivo(true);

        Cliente salvo = clienteRepository.save(cliente);
        String token = jwtService.generateToken(salvo.getEmail(), salvo.getPerfil());
        return new AuthResponse(token, salvo.getId(), salvo.getNome(), salvo.getEmail(), salvo.getPerfil());
    }

    @Transactional(readOnly = true)
    public AuthResponse autenticar(LoginRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        Cliente cliente = clienteRepository.findByEmail(email)
                .filter(Cliente::isAtivo)
                .orElseThrow(() -> new UnauthorizedException("E-mail ou senha inválidos"));

        if (!passwordEncoder.matches(request.senha(), cliente.getSenhaHash())) {
            throw new UnauthorizedException("E-mail ou senha inválidos");
        }

        String token = jwtService.generateToken(cliente.getEmail(), cliente.getPerfil());
        return new AuthResponse(token, cliente.getId(), cliente.getNome(), cliente.getEmail(), cliente.getPerfil());
    }

    @Transactional(readOnly = true)
    public ClienteResponse buscarPerfil(String email) {
        Cliente cliente = buscarPorEmail(email);
        return new ClienteResponse(
                cliente.getId(),
                cliente.getNome(),
                cliente.getEmail(),
                cliente.getCpf(),
                cliente.getTelefone(),
                cliente.getPerfil()
        );
    }

    @Transactional(readOnly = true)
    public List<EnderecoResponse> listarEnderecos(String email) {
        Cliente cliente = buscarPorEmail(email);
        return enderecoRepository.findByClienteIdOrderByPrincipalDescIdAsc(cliente.getId()).stream()
                .map(this::toEnderecoResponse)
                .toList();
    }

    @Transactional
    public EnderecoResponse adicionarEndereco(String email, EnderecoRequest request) {
        Cliente cliente = buscarPorEmail(email);

        List<Endereco> existentes = enderecoRepository.findByClienteIdOrderByPrincipalDescIdAsc(cliente.getId());
        boolean definirComoPrincipal = request.principal() || existentes.isEmpty();
        if (definirComoPrincipal) {
            for (Endereco e : existentes) {
                if (e.isPrincipal()) {
                    e.setPrincipal(false);
                    enderecoRepository.save(e);
                }
            }
        }

        Endereco endereco = new Endereco();
        endereco.setCliente(cliente);
        endereco.setCep(request.cep().trim());
        endereco.setLogradouro(request.logradouro().trim());
        endereco.setNumero(request.numero().trim());
        endereco.setComplemento(blankToNull(request.complemento()));
        endereco.setBairro(request.bairro().trim());
        endereco.setCidade(request.cidade().trim());
        endereco.setEstado(request.estado().trim().toUpperCase(Locale.ROOT));
        endereco.setPrincipal(definirComoPrincipal);

        return toEnderecoResponse(enderecoRepository.save(endereco));
    }

    @Transactional
    public void removerEndereco(String email, Long enderecoId) {
        Cliente cliente = buscarPorEmail(email);
        Endereco endereco = enderecoRepository.findByIdAndClienteId(enderecoId, cliente.getId())
                .orElseThrow(() -> new NotFoundException("Endereço não encontrado"));
        enderecoRepository.delete(endereco);
    }

    private Cliente buscarPorEmail(String email) {
        return clienteRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("Cliente não encontrado"));
    }

    private EnderecoResponse toEnderecoResponse(Endereco e) {
        return new EnderecoResponse(
                e.getId(),
                e.getCep(),
                e.getLogradouro(),
                e.getNumero(),
                e.getComplemento(),
                e.getBairro(),
                e.getCidade(),
                e.getEstado(),
                e.isPrincipal()
        );
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
