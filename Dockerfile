FROM 739275447750.dkr.ecr.us-east-1.amazonaws.com/eqms-dev:base_image_node_22_alpine

WORKDIR /app
 
COPY package*.json ./
 
COPY .env ./

COPY . ./

COPY entrypoint.sh /app/entrypoint.sh
 
RUN chmod +x /app/entrypoint.sh
 
ENTRYPOINT ["sh", "/app/entrypoint.sh"]

EXPOSE 3000