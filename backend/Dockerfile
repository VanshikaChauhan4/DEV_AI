# Build and test the Spring Boot service with Java 17.
FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /workspace
COPY backend/pom.xml ./pom.xml
COPY backend/src ./src
RUN mvn -B clean verify

# Run the packaged application on a smaller Java 17 runtime image.
FROM eclipse-temurin:17-jre
WORKDIR /app
RUN mkdir -p /app/data
ENV JAVA_OPTS=""
COPY --from=build /workspace/target/devai-backend-0.1.0.jar /app/app.jar
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar /app/app.jar"]