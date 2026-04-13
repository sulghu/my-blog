package com.blog;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * 博客系统启动类
 * <p>
 * Spring Boot 入口，自动扫描 com.blog 包下的所有组件。
 * 通过 @MapperScan 指定 Mapper 接口扫描路径，避免在每个 Mapper 上单独标注 @Mapper。
 * </p>
 */
@SpringBootApplication
@MapperScan("com.blog.mapper")
@EnableScheduling
public class BlogApplication {

    public static void main(String[] args) {
        SpringApplication.run(BlogApplication.class, args);
    }
}
