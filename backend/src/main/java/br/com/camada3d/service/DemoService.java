package br.com.camada3d.service;

import br.com.camada3d.dto.ClientDtos.ClientRequest;
import br.com.camada3d.dto.OrderDtos.OrderRequest;
import br.com.camada3d.exception.BusinessException;
import br.com.camada3d.model.*;
import br.com.camada3d.repository.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneId;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DemoService {

    private final ClientRepository clients;
    private final OrderRepository orders;
    private final ClientService clientService;
    private final OrderService orderService;

    public DemoService(
        ClientRepository clients,
        OrderRepository orders,
        ClientService clientService,
        OrderService orderService
    ) {
        this.clients = clients;
        this.orders = orders;
        this.clientService = clientService;
        this.orderService = orderService;
    }

    @Transactional
    public void load(Long ownerId) {
        if (
            clients.existsByOwnerId(ownerId) || orders.existsByOwnerId(ownerId)
        ) throw new BusinessException(
            HttpStatus.CONFLICT,
            "Os exemplos só podem ser carregados em uma conta sem clientes e encomendas."
        );
        Long ana = clientService
            .save(
                ownerId,
                null,
                new ClientRequest(
                    "Ana Oliveira",
                    "ana@example.com",
                    "(35) 99910-2030",
                    "Prefere contato por WhatsApp."
                )
            )
            .id();
        Long pedro = clientService
            .save(
                ownerId,
                null,
                new ClientRequest("Pedro Martins", "pedro@example.com", "(35) 99920-3040", "")
            )
            .id();
        Long studio = clientService
            .save(
                ownerId,
                null,
                new ClientRequest(
                    "Estúdio Forma",
                    "forma@example.com",
                    "(35) 99930-4050",
                    "Maquetes e peças para arquitetura."
                )
            )
            .id();
        Long marina = clientService
            .save(
                ownerId,
                null,
                new ClientRequest("Marina Costa", "marina@example.com", "(35) 99940-5060", "")
            )
            .id();
        add(
            ownerId,
            ana,
            "Vaso espiral",
            "Vaso decorativo de 18 cm, acabamento fosco.",
            Material.PLA,
            "Terracota",
            2,
            "85",
            "60",
            2,
            OrderStatus.EM_PRODUCAO,
            "vaso_espiral.stl"
        );
        add(
            ownerId,
            studio,
            "Maquete — Casa Horizonte",
            "Maquete na escala 1:100, com base removível.",
            Material.PLA,
            "Branco",
            1,
            "420",
            "210",
            5,
            OrderStatus.ACABAMENTO,
            "casa_horizonte.3mf"
        );
        add(
            ownerId,
            pedro,
            "Suporte para headset",
            "Suporte de mesa com passagem para cabo.",
            Material.PETG,
            "Preto",
            1,
            "65",
            "65",
            0,
            OrderStatus.PRONTO,
            "suporte_headset.stl"
        );
        add(
            ownerId,
            marina,
            "Miniatura de personagem",
            "Miniatura de 12 cm para pintura posterior.",
            Material.RESINA,
            "Cinza",
            1,
            "145",
            "0",
            7,
            OrderStatus.ORCAMENTO,
            "miniatura.stl"
        );
        add(
            ownerId,
            studio,
            "Conectores de protótipo",
            "Encaixes sob medida para apresentação do protótipo.",
            Material.ABS,
            "Azul",
            8,
            "18.50",
            "50",
            -1,
            OrderStatus.APROVADO,
            "conector_v3.stl"
        );
        add(
            ownerId,
            ana,
            "Kit de organizadores",
            "Três divisórias para gaveta.",
            Material.PLA,
            "Verde",
            3,
            "32",
            "96",
            -3,
            OrderStatus.ENTREGUE,
            "organizador.stl"
        );
    }

    private void add(
        Long ownerId,
        Long clientId,
        String title,
        String description,
        Material material,
        String color,
        int quantity,
        String price,
        String paid,
        int days,
        OrderStatus status,
        String model
    ) {
        orderService.save(
            ownerId,
            null,
            new OrderRequest(
                clientId,
                title,
                description,
                material,
                color,
                quantity,
                new BigDecimal("150"),
                new BigDecimal("4.5"),
                new BigDecimal(price),
                new BigDecimal(paid),
                LocalDate.now(ZoneId.of("America/Sao_Paulo")).plusDays(days),
                status,
                model,
                ""
            )
        );
    }
}
