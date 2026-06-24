// ── CONFIGURAÇÕES DO BROKER ─────────────────────────────────────────
const BROKER_IP = "10.132.112.5"; 
const PORTA_WS = "9001"; // Teste 8000 se a 9001 falhar, ou ajuste conforme o laboratório

const TOPICO_SUBSCRIBE_DASH = "senai/grupo5/hello"; 
const TOPICO_PUBLISH_DASH = "senai/grupo5/grupo5"; 

const urlBroker = `ws://${BROKER_IP}:${PORTA_WS}`;
console.log("[DASHBOARD] Tentando conectar em:", urlBroker);
const client = mqtt.connect(urlBroker);

client.on('connect', () => {
    console.log(`[DASHBOARD] Conectado via WebSocket com sucesso!`);
    client.subscribe(TOPICO_SUBSCRIBE_DASH, (err) => {
        if (!err) console.log(`[DASHBOARD] Inscrito no tópico: ${TOPICO_SUBSCRIBE_DASH}`);
    });
});

client.on('error', (err) => {
    console.error("[DASHBOARD] Erro de conexão MQTT:", err);
});

// ── 1. PROCESSAMENTO DE DADOS RECEBIDOS ──────────────────────
client.on('message', (topic, message) => {
    if (topic === TOPICO_SUBSCRIBE_DASH) {
        try {
            let leitura = JSON.parse(message.toString());
            console.log("[DASHBOARD] Dados recebidos do Pico:", leitura); // Mostra no F12 do navegador
            processarDadosPico(leitura);
        } catch (erro) {
            console.error("[ERRO JSON] Payload inválido:", message.toString());
        }
    }
});

function processarDadosPico(leitura) {
    // A) Setor da Carga
    if (leitura.carga) {
        if (!isNaN(leitura.carga.temperatura_C)) {
            document.getElementById('temp-carga').textContent = parseFloat(leitura.carga.temperatura_C).toFixed(1);
        }
        if (!isNaN(leitura.carga.umidade_porcento)) {
            document.getElementById('umid-carga').textContent = parseFloat(leitura.carga.umidade_porcento).toFixed(1);
        }
    }
    
    // B) Setor do Motor
    if (leitura.motor) {
        if (!isNaN(leitura.motor.temperatura_C)) {
            document.getElementById('temp-motor').textContent = parseFloat(leitura.motor.temperatura_C).toFixed(1);
        }
        if (!isNaN(leitura.motor.gas_ppm)) {
            document.getElementById('gas-motor').textContent = Math.round(leitura.motor.gas_ppm);
        }
    }

    // C) Geolocalização
    if (leitura.gps) {
        if (!isNaN(leitura.gps.latitude)) {
            document.getElementById('gps-lat').textContent = parseFloat(leitura.gps.latitude).toFixed(4);
        }
        if (!isNaN(leitura.gps.longitude)) {
            document.getElementById('gps-lng').textContent = parseFloat(leitura.gps.longitude).toFixed(4);
        }
    }

    // D) Status da Rota
    let rotaStatus = document.getElementById('rota-status');
    if (rotaStatus) {
        if (leitura.status_emergencia === 2) {
            rotaStatus.textContent = "CRÍTICO: Anomalia veicular! Motor Interrompido por segurança.";
        } else if (leitura.status_emergencia === 1) {
            rotaStatus.textContent = "AVISO LOGÍSTICA: Carga aquecendo! Sugerindo desvios proativos via API.";
        } else {
            rotaStatus.textContent = "Rota Monitorada: Condições operacionais estáveis e seguras.";
        }
    }
}

// ── 2. ENVIO DE COMANDOS (BOTÕES) ───────────────────────────────────
document.getElementById('btn-rele-off').addEventListener('click', () => {
    client.publish(TOPICO_PUBLISH_DASH, "RELE_DESLIGAR");
    document.getElementById('status-rele').textContent = "BLOQUEADO REMOTAMENTE";
    document.getElementById('status-rele').style.color = "red";
    console.log("[DASHBOARD] Comando enviado: RELE_DESLIGAR");
});

document.getElementById('btn-rele-on').addEventListener('click', () => {
    client.publish(TOPICO_PUBLISH_DASH, "RELE_LIGAR");
    document.getElementById('status-rele').textContent = "Operação Normal";
    document.getElementById('status-rele').style.color = "green";
    console.log("[DASHBOARD] Comando enviado: RELE_LIGAR");
});