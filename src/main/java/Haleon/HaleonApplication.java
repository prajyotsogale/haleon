package Haleon;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@ConfigurationPropertiesScan
@SpringBootApplication
public class HaleonApplication {

	public static void main(String[] args) {
		SpringApplication.run(HaleonApplication.class, args);
	}

}
