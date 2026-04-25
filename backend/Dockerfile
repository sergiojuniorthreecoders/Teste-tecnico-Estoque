FROM maven:3.9.6-eclipse-temurin-17 AS builder
WORKDIR /app

# Copy parent POM and all module POMs first to layer-cache dependencies separately
COPY pom.xml .
COPY service/pom.xml service/pom.xml
COPY dto/pom.xml dto/pom.xml
COPY ws/pom.xml ws/pom.xml
RUN mvn dependency:go-offline -B

# Copy source and build
COPY service/src service/src
COPY dto/src dto/src
COPY ws/src ws/src
RUN mvn clean package -DskipTests -B

# Only the ws module produces the runnable fat JAR
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=builder /app/ws/target/products-ws-*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
