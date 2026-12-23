package dev.ers;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Configuration;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** What deploy/components/vault-agent relies on: files written by vault-agent become ERS settings. */
class VaultSecretFilesTest {

	@Configuration
	static class Empty {
	}

	private static String clientSecret(Path dir) {
		try (var context = new SpringApplicationBuilder(Empty.class).web(WebApplicationType.NONE)
				.run("--spring.config.import=configtree:" + dir + "/")) {
			return context.getEnvironment().getProperty("ers.heimdall.client-secret");
		}
	}

	@Test
	void aFileFromVaultAgentSetsTheHeimdallSecret(@TempDir Path dir) throws Exception {
		Files.writeString(dir.resolve("ERS_HEIMDALL_CLIENT_SECRET"), "dummy \"quoted\" value");
		assertThat(clientSecret(dir)).isEqualTo("dummy \"quoted\" value");
	}

	@Test
	void aMissingDirectoryStopsTheStart(@TempDir Path dir) {
		assertThatThrownBy(() -> clientSecret(dir.resolve("nope"))).hasMessageContaining("nope");
	}
}
