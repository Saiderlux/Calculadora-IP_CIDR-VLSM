function ipToInt(ip) {
    const parts = ip.split('.').map(Number);
    return (parts[0] << 24) + (parts[1] << 16) + (parts[2] << 8) + parts[3];
}

function intToIp(int) {
    return [
        (int >>> 24) & 0xFF,
        (int >>> 16) & 0xFF,
        (int >>> 8) & 0xFF,
        int & 0xFF
    ].join('.');
}

function ipToBinary(ip) {
    return ip.split('.').map(octet => 
        parseInt(octet).toString(2).padStart(8, '0')
    ).join('.');
}

function cidrToMask(cidr) {
    const mask = -1 << (32 - cidr);
    return intToIp(mask >>> 0);
}

function maskToCidr(mask) {
    const binary = mask.split('.').map(octet => 
        parseInt(octet).toString(2).padStart(8, '0')
    ).join('');
    return binary.split('1').length - 1;
}

function getNetworkClass(firstOctet) {
    if (firstOctet >= 1 && firstOctet <= 126) return 'A';
    if (firstOctet >= 128 && firstOctet <= 191) return 'B';
    if (firstOctet >= 192 && firstOctet <= 223) return 'C';
    if (firstOctet >= 224 && firstOctet <= 239) return 'D (Multicast)';
    if (firstOctet >= 240 && firstOctet <= 255) return 'E (Experimental)';
    return 'Unknown';
}

function getNetworkType(ip, cidr) {
    const firstOctet = parseInt(ip.split('.')[0]);
    const secondOctet = parseInt(ip.split('.')[1]);
    
    if (firstOctet == 10) return 'Clase A, Red Privada';
    if (firstOctet == 172 && secondOctet >= 16 && secondOctet <= 31) return 'Clase B, Red Privada';
    if (firstOctet == 192 && secondOctet == 168) return 'Clase C, Red Privada';
    if (firstOctet == 127) return 'Loopback';
    if (firstOctet >= 224 && firstOctet <= 239) return 'Multicast';
    
    const netClass = getNetworkClass(firstOctet);
    return `Clase ${netClass}, Red Pública`;
}

function validarIP(ip) {
    const parts = ip.split('.');
    if (parts.length !== 4) return false;
    return parts.every(part => {
        const num = Number(part);
        return num >= 0 && num <= 255 && part === num.toString();
    });
}

function showError(msg) {
    const errorDiv = document.getElementById('errorMsg');
    errorDiv.textContent = msg;
    errorDiv.style.display = 'block';
    document.getElementById('results').style.display = 'none';
}

function hideError() {
    document.getElementById('errorMsg').style.display = 'none';
}

function calcular() {
    hideError();

    const ipInput = document.getElementById('ipAddress').value.trim();
    let maskInput = document.getElementById('netmask').value.trim();

    // Validar IP
    if (!validarIP(ipInput)) {
        showError('Dirección IP inválida. Use el formato XXX.XXX.XXX.XXX');
        return;
    }

    // Procesar máscara
    let cidr;
    let mask;

    if (maskInput.startsWith('/')) {
        cidr = parseInt(maskInput.substring(1));
        if (cidr < 0 || cidr > 32) {
            showError('CIDR inválido. Use un valor entre /0 y /32');
            return;
        }
        mask = cidrToMask(cidr);
    } else if (validarIP(maskInput)) {
        mask = maskInput;
        cidr = maskToCidr(mask);
    } else {
        showError('Máscara inválida. Use formato /XX o XXX.XXX.XXX.XXX');
        return;
    }

    // Calcular valores
    const ipInt = ipToInt(ipInput);
    const maskInt = ipToInt(mask);
    const networkInt = ipInt & maskInt;
    const wildcardInt = ~maskInt >>> 0;
    const broadcastInt = networkInt | wildcardInt;
    const firstHostInt = networkInt + 1;
    const lastHostInt = broadcastInt - 1;
    const hostsPerNet = Math.pow(2, 32 - cidr) - 2;

    const firstOctet = parseInt(ipInput.split('.')[0]);

    // Mostrar resultados
    document.getElementById('clase').textContent = getNetworkClass(firstOctet);
    document.getElementById('ipDecimal').textContent = ipInput;
    document.getElementById('ipBinary').textContent = ipToBinary(ipInput);
    
    document.getElementById('maskDecimal').textContent = `${mask} = /${cidr}`;
    document.getElementById('maskBinary').textContent = ipToBinary(mask);
    
    document.getElementById('wildcard').textContent = intToIp(wildcardInt);
    document.getElementById('wildcardBinary').textContent = ipToBinary(intToIp(wildcardInt));
    
    document.getElementById('network').textContent = `${intToIp(networkInt)}/${cidr}`;
    document.getElementById('networkBinary').textContent = ipToBinary(intToIp(networkInt));
    
    if (hostsPerNet > 0) {
        document.getElementById('firstHost').textContent = intToIp(firstHostInt);
        document.getElementById('firstHostBinary').textContent = ipToBinary(intToIp(firstHostInt));
        
        document.getElementById('lastHost').textContent = intToIp(lastHostInt);
        document.getElementById('lastHostBinary').textContent = ipToBinary(intToIp(lastHostInt));
    } else {
        document.getElementById('firstHost').textContent = 'N/A';
        document.getElementById('firstHostBinary').textContent = '';
        document.getElementById('lastHost').textContent = 'N/A';
        document.getElementById('lastHostBinary').textContent = '';
    }
    
    document.getElementById('broadcast').textContent = intToIp(broadcastInt);
    document.getElementById('broadcastBinary').textContent = ipToBinary(intToIp(broadcastInt));
    
    document.getElementById('hostsPerNet').textContent = hostsPerNet > 0 ? hostsPerNet : '0 (Point-to-Point)';
    document.getElementById('networkType').textContent = getNetworkType(ipInput, cidr);

    document.getElementById('results').style.display = 'block';
}

function limpiar() {
    document.getElementById('ipAddress').value = '';
    document.getElementById('netmask').value = '';
    document.getElementById('results').style.display = 'none';
    hideError();
}

// Permitir calcular con Enter
document.getElementById('ipAddress').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') calcular();
});
document.getElementById('netmask').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') calcular();
});
