FROM node:20-slim

# 1. අවශ්‍ය පැකේජ ස්ථාපනය කිරීම
RUN apt-get update && apt-get install -y git python3 python3-pip ffmpeg && rm -rf /var/lib/apt/lists/*

# 2. MediaFlow Proxy ස්ථාපනය කිරීම
RUN pip3 install --no-cache-dir --break-system-packages mediaflow-proxy uvicorn

WORKDIR /app

# 3. නිවැරදි GitHub Repository URL එකෙන් Clone කිරීම
RUN git clone https://github.com /app/TMDB-Embed-API

WORKDIR /app/TMDB-Embed-API
RUN npm install --production

# 4. Start script එක සැකසීම
COPY start.sh /app/start.sh
RUN chmod +x /app/start.sh

EXPOSE 10000 8888

CMD ["/app/start.sh"]
