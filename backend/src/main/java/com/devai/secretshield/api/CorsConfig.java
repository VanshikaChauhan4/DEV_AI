package com.devai.secretshield.api;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.*;
@Configuration
public class CorsConfig implements WebMvcConfigurer {
 private final SecretScanRateLimitInterceptor rateLimitInterceptor;
 public CorsConfig(SecretScanRateLimitInterceptor rateLimitInterceptor) {
  this.rateLimitInterceptor = rateLimitInterceptor;
 }
 @Override public void addCorsMappings(CorsRegistry registry){
  registry.addMapping("/api/tools/secrets")
   .allowedOriginPatterns("http://localhost:*","http://127.0.0.1:*")
   .allowedMethods("POST","OPTIONS").allowedHeaders("Content-Type");
 }
 @Override public void addInterceptors(InterceptorRegistry registry) {
  registry.addInterceptor(rateLimitInterceptor).addPathPatterns("/api/tools/secrets");
 }
}
