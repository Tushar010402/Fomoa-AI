#!/bin/bash
# Fomoa AI - GCP T4 Ollama Setup Script
# Run this on your GCP instance via Cloud Console SSH

set -e

echo "=========================================="
echo "Fomoa AI - GCP T4 Ollama Setup"
echo "=========================================="

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    echo -e "${YELLOW}Please run as root (sudo bash setup-gcp-ollama.sh)${NC}"
    exit 1
fi

echo -e "\n${GREEN}Step 1: Installing NVIDIA drivers...${NC}"
# Check if NVIDIA driver is already installed
if nvidia-smi &>/dev/null; then
    echo "NVIDIA driver already installed"
    nvidia-smi --query-gpu=name,memory.total --format=csv
else
    echo "Installing NVIDIA driver..."
    apt-get update
    apt-get install -y linux-headers-$(uname -r)

    # Install NVIDIA driver for T4
    curl -fsSL https://nvidia.github.io/libnvidia-container/gpgkey | gpg --dearmor -o /usr/share/keyrings/nvidia-container-toolkit-keyring.gpg
    curl -s -L https://nvidia.github.io/libnvidia-container/stable/deb/nvidia-container-toolkit.list | \
        sed 's#deb https://#deb [signed-by=/usr/share/keyrings/nvidia-container-toolkit-keyring.gpg] https://#g' | \
        tee /etc/apt/sources.list.d/nvidia-container-toolkit.list
    apt-get update
    apt-get install -y nvidia-driver-535 nvidia-container-toolkit

    echo -e "${YELLOW}NVIDIA driver installed. A reboot may be required.${NC}"
fi

echo -e "\n${GREEN}Step 2: Installing Ollama...${NC}"
if command -v ollama &>/dev/null; then
    echo "Ollama already installed"
    ollama --version
else
    curl -fsSL https://ollama.com/install.sh | sh
fi

echo -e "\n${GREEN}Step 3: Configuring Ollama for external access...${NC}"

# Create systemd override directory
mkdir -p /etc/systemd/system/ollama.service.d

# Create override configuration
cat > /etc/systemd/system/ollama.service.d/override.conf << 'EOF'
[Service]
# Allow external connections
Environment="OLLAMA_HOST=0.0.0.0:11434"

# Keep models in memory permanently
Environment="OLLAMA_KEEP_ALIVE=-1"

# Enable Flash Attention for T4 GPU
Environment="OLLAMA_FLASH_ATTENTION=1"

# T4 has 16GB VRAM - can handle multiple concurrent requests
Environment="OLLAMA_NUM_PARALLEL=6"

# Maximum models loaded simultaneously
Environment="OLLAMA_MAX_LOADED_MODELS=2"

# Full GPU layers for maximum quality
Environment="OLLAMA_GPU_LAYERS=999"
EOF

# Reload systemd and restart Ollama
systemctl daemon-reload
systemctl enable ollama
systemctl restart ollama

echo -e "\n${GREEN}Step 4: Waiting for Ollama to start...${NC}"
sleep 5

# Check if Ollama is running
if curl -s http://localhost:11434/api/tags > /dev/null; then
    echo -e "${GREEN}Ollama is running!${NC}"
else
    echo -e "${RED}Ollama failed to start. Checking logs...${NC}"
    journalctl -u ollama -n 20
    exit 1
fi

echo -e "\n${GREEN}Step 5: Pulling Qwen2.5 Vision model (7B)...${NC}"
echo "This may take 10-15 minutes depending on network speed..."
ollama pull qwen2.5vl:7b

echo -e "\n${GREEN}Step 6: Testing the model...${NC}"
echo "Testing inference..."
time curl -s http://localhost:11434/api/chat -d '{
    "model": "qwen2.5vl:7b",
    "messages": [{"role": "user", "content": "Hello"}],
    "stream": false
}' | head -c 500

echo -e "\n\n${GREEN}Step 7: Firewall status...${NC}"
# Check if ufw is installed
if command -v ufw &>/dev/null; then
    ufw status
else
    echo "UFW not installed (GCP uses external firewall)"
fi

echo -e "\n=========================================="
echo -e "${GREEN}Setup Complete!${NC}"
echo "=========================================="
echo ""
echo "External IP: $(curl -s http://metadata.google.internal/computeMetadata/v1/instance/network-interfaces/0/access-configs/0/external-ip -H 'Metadata-Flavor: Google')"
echo ""
echo "Test from Server 1 with:"
echo "  curl http://$(curl -s http://metadata.google.internal/computeMetadata/v1/instance/network-interfaces/0/access-configs/0/external-ip -H 'Metadata-Flavor: Google'):11434/api/tags"
echo ""
echo -e "${YELLOW}IMPORTANT: Make sure GCP firewall allows port 11434 from Server 1 IP only!${NC}"
echo ""
echo "GPU Status:"
nvidia-smi --query-gpu=name,memory.total,memory.used,utilization.gpu --format=csv
