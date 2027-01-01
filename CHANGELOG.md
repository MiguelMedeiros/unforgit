# Changelog

## Unreleased

### Changed

* **cli:** require Node.js 24.15+ and use its built-in SQLite driver, removing the native `better-sqlite3` install dependency and its deprecated `prebuild-install` warning while preserving existing local database files

## [0.11.68](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.67...v0.11.68) (2027-01-01)


### Bug Fixes

* **db:** apply recall filters to semantic-only matches ([#277](https://github.com/MiguelMedeiros/unforgit/issues/277)) ([4dd6aca](https://github.com/MiguelMedeiros/unforgit/commit/4dd6aca1e4e2d7b2717b0a9802b7ae9612247206))

## [0.11.67](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.66...v0.11.67) (2026-12-30)


### Bug Fixes

* **deps:** patch ws and js-yaml denial of service advisories ([#275](https://github.com/MiguelMedeiros/unforgit/issues/275)) ([212ee08](https://github.com/MiguelMedeiros/unforgit/commit/212ee0865e0a5903a72f3ff6225db13810fb262f))

## [0.11.66](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.65...v0.11.66) (2026-12-28)


### Bug Fixes

* **cli:** make merge supersede source memories unless --no-supersede is set ([#272](https://github.com/MiguelMedeiros/unforgit/issues/272)) ([4366923](https://github.com/MiguelMedeiros/unforgit/commit/43669239e61f300b37f9a7cca89fd0b20c5ef5d9))

## [0.11.65](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.64...v0.11.65) (2026-12-26)


### Bug Fixes

* **core:** block common credential formats on markdown memory import ([#270](https://github.com/MiguelMedeiros/unforgit/issues/270)) ([b2590ca](https://github.com/MiguelMedeiros/unforgit/commit/b2590ca75a9f36b3e7ac3a1804e6c29cfd621874))

## [0.11.64](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.63...v0.11.64) (2026-12-24)


### Bug Fixes

* **api:** reject unsupported enum values on sync push ([#268](https://github.com/MiguelMedeiros/unforgit/issues/268)) ([601a61d](https://github.com/MiguelMedeiros/unforgit/commit/601a61dfefbf4b03360d71070ffaa70cbbb68076))

## [0.11.63](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.62...v0.11.63) (2026-12-22)


### Bug Fixes

* **deps:** patch es-toolkit and hono advisories (GHSA-mc5p-3gj7-h877) ([#266](https://github.com/MiguelMedeiros/unforgit/issues/266)) ([2b09ace](https://github.com/MiguelMedeiros/unforgit/commit/2b09ace844649b91a7426da95ed1f9637b97e624))

## [0.11.62](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.61...v0.11.62) (2026-12-22)


### Bug Fixes

* **deps:** update mysql2 to 3.25.0 (GHSA-f763-mv98-7rv9) ([#264](https://github.com/MiguelMedeiros/unforgit/issues/264)) ([3cd2b4c](https://github.com/MiguelMedeiros/unforgit/commit/3cd2b4ca9558783489fcb1a07d7cd0f23c2a1520))

## [0.11.61](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.60...v0.11.61) (2026-12-20)


### Bug Fixes

* **admin:** bound server-side API calls with a timeout ([#261](https://github.com/MiguelMedeiros/unforgit/issues/261)) ([6c4e6eb](https://github.com/MiguelMedeiros/unforgit/commit/6c4e6ebabaebc494d776767080ee863870c273bc))
* **db:** reject unknown sort directions in remote memory listing ([#263](https://github.com/MiguelMedeiros/unforgit/issues/263)) ([d53d687](https://github.com/MiguelMedeiros/unforgit/commit/d53d687b94e70729f16a0dda31356f642e59f328))

## [0.11.60](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.59...v0.11.60) (2026-12-17)


### Bug Fixes

* **core:** bound OpenAI embedding requests with a timeout ([#258](https://github.com/MiguelMedeiros/unforgit/issues/258)) ([5364917](https://github.com/MiguelMedeiros/unforgit/commit/5364917e29d4e69f0170d291e27428469f8220e1))
* **deps:** update vite to 7.3.8 (GHSA-p4f5-76q4-ffq7) ([#260](https://github.com/MiguelMedeiros/unforgit/issues/260)) ([c5db2e3](https://github.com/MiguelMedeiros/unforgit/commit/c5db2e382fedb11e76905bb752963973d3cbb82f))

## [0.11.59](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.58...v0.11.59) (2026-12-16)


### Bug Fixes

* **deps:** override semver to patched versions (GHSA-rfgr-cjwv-66j6) ([#256](https://github.com/MiguelMedeiros/unforgit/issues/256)) ([22ea9e1](https://github.com/MiguelMedeiros/unforgit/commit/22ea9e19e2bc66183c6158e13b9515aa0fdf4005))

## [0.11.58](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.57...v0.11.58) (2026-12-14)


### Bug Fixes

* **api:** bound GitHub OAuth callback requests with a timeout ([#254](https://github.com/MiguelMedeiros/unforgit/issues/254)) ([157afb1](https://github.com/MiguelMedeiros/unforgit/commit/157afb15a9fb8d837d1b07992f27c8c53b6b046a))

## [0.11.57](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.56...v0.11.57) (2026-12-14)


### Bug Fixes

* **db:** lowercase scope ids in remote hybrid semantic recall ([#251](https://github.com/MiguelMedeiros/unforgit/issues/251)) ([e6bde2c](https://github.com/MiguelMedeiros/unforgit/commit/e6bde2c7d8c9a7832caa9cf7dec26c7d269da35b))
* **db:** lowercase scope ids in remote TTL expiry ([#253](https://github.com/MiguelMedeiros/unforgit/issues/253)) ([b3c4ea2](https://github.com/MiguelMedeiros/unforgit/commit/b3c4ea21e0cc88c1ff2104b87cfc4f0b8e8dc6cc))

## [0.11.56](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.55...v0.11.56) (2026-12-11)


### Bug Fixes

* **web:** bound dashboard graph remote fetches with a timeout ([#250](https://github.com/MiguelMedeiros/unforgit/issues/250)) ([4bcbfcf](https://github.com/MiguelMedeiros/unforgit/commit/4bcbfcf227a457f146b003d859814b379ff8aad8))
* **web:** bound dashboard sync and promote remote calls with a timeout ([#248](https://github.com/MiguelMedeiros/unforgit/issues/248)) ([c108f60](https://github.com/MiguelMedeiros/unforgit/commit/c108f6018266ba4f71a0e2d55b078a28b8acdf54))

## [0.11.55](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.54...v0.11.55) (2026-12-09)


### Bug Fixes

* **db:** lowercase scope ids on remaining remote reads and reset ([#247](https://github.com/MiguelMedeiros/unforgit/issues/247)) ([9713c77](https://github.com/MiguelMedeiros/unforgit/commit/9713c77545e58a41245b5ea19f6eeded1869bf96))
* **db:** match lowercased scope ids on remote reads ([#245](https://github.com/MiguelMedeiros/unforgit/issues/245)) ([25a9f07](https://github.com/MiguelMedeiros/unforgit/commit/25a9f0714f5e6d1a7bc1a10ac538fd2f459cdaea))

## [0.11.54](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.53...v0.11.54) (2026-12-06)


### Bug Fixes

* **core:** keep non-ASCII letters in markdown memory tags ([#244](https://github.com/MiguelMedeiros/unforgit/issues/244)) ([f5e4cb5](https://github.com/MiguelMedeiros/unforgit/commit/f5e4cb5a70c9596902327dd511ba31d8b4a50d8e))
* **core:** keep non-ASCII words in auto-link queries ([#242](https://github.com/MiguelMedeiros/unforgit/issues/242)) ([e4ef9f8](https://github.com/MiguelMedeiros/unforgit/commit/e4ef9f819fec892dc92e4b7b5e433fb299b73f56))

## [0.11.53](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.52...v0.11.53) (2026-12-02)


### Bug Fixes

* **db:** keep non-ASCII words in remote PostgreSQL FTS recall ([#240](https://github.com/MiguelMedeiros/unforgit/issues/240)) ([52d46a0](https://github.com/MiguelMedeiros/unforgit/commit/52d46a0f00ad6a3afee3c0b8229cd32a471144cc))

## [0.11.52](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.51...v0.11.52) (2026-12-02)


### Bug Fixes

* **deps:** patch minimatch and ws advisories ([#238](https://github.com/MiguelMedeiros/unforgit/issues/238)) ([3ee7a23](https://github.com/MiguelMedeiros/unforgit/commit/3ee7a23c9405be0a8f0f0dd780ff583aef4cfa94))

## [0.11.51](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.50...v0.11.51) (2026-12-01)


### Bug Fixes

* **deps:** patch cross-spawn command injection advisory (GHSA-ghv9-86vm-4v8m) ([#237](https://github.com/MiguelMedeiros/unforgit/issues/237)) ([366ef6c](https://github.com/MiguelMedeiros/unforgit/commit/366ef6c6a79ff81f0afd08453adb0699548d8d5f))
* **web:** keep non-ASCII words in dashboard FTS recall and search ([#235](https://github.com/MiguelMedeiros/unforgit/issues/235)) ([9094634](https://github.com/MiguelMedeiros/unforgit/commit/90946343ed9678eb9173ab4a50e301ffb7d8f9d0))

## [0.11.50](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.49...v0.11.50) (2026-11-28)


### Bug Fixes

* **db:** keep non-ASCII words in local FTS recall and search ([#233](https://github.com/MiguelMedeiros/unforgit/issues/233)) ([94319de](https://github.com/MiguelMedeiros/unforgit/commit/94319de5d7e5c815e211040bb0ea9febbd894c6c))

## [0.11.49](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.48...v0.11.49) (2026-11-26)


### Bug Fixes

* **db:** make local consolidation atomic and reject duplicate source IDs ([#231](https://github.com/MiguelMedeiros/unforgit/issues/231)) ([23c6cc4](https://github.com/MiguelMedeiros/unforgit/commit/23c6cc44c93a9a70851c9ade7b4075594ae58692))

## [0.11.48](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.47...v0.11.48) (2026-11-26)


### Bug Fixes

* **admin:** paginate and validate consolidation candidates and timeline queries ([#229](https://github.com/MiguelMedeiros/unforgit/issues/229)) ([d5d565c](https://github.com/MiguelMedeiros/unforgit/commit/d5d565c269bb83cd6e2cafdd08a9a6fc0c801617))

## [0.11.47](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.46...v0.11.47) (2026-11-24)


### Bug Fixes

* **mcp:** print full memory IDs so tool output can be fed back into sibling tools ([#227](https://github.com/MiguelMedeiros/unforgit/issues/227)) ([5b1bb32](https://github.com/MiguelMedeiros/unforgit/commit/5b1bb32938485c7172ef6a1fcb97117431a8a6cb))

## [0.11.46](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.45...v0.11.46) (2026-11-22)


### Bug Fixes

* **cli:** reject invalid suggestions --max and --limit values ([#224](https://github.com/MiguelMedeiros/unforgit/issues/224)) ([5109794](https://github.com/MiguelMedeiros/unforgit/commit/510979449b79face70daa34059e4aa9eb1b61162))
* **dashboard:** redact legacy secrets from /api/config response ([#226](https://github.com/MiguelMedeiros/unforgit/issues/226)) ([d1c7781](https://github.com/MiguelMedeiros/unforgit/commit/d1c77819159789d0c9d9414af4daaba07800a095))

## [0.11.45](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.44...v0.11.45) (2026-11-20)


### Bug Fixes

* **deps:** patch effect ReDoS and Next.js 15 advisories ([#222](https://github.com/MiguelMedeiros/unforgit/issues/222)) ([c88c392](https://github.com/MiguelMedeiros/unforgit/commit/c88c392c09b3e25a4b8fe072f96be53bc8493194))

## [0.11.44](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.43...v0.11.44) (2026-11-18)


### Bug Fixes

* **dashboard:** backfill embeddings with the configured provider and record dimensions ([#220](https://github.com/MiguelMedeiros/unforgit/issues/220)) ([0633053](https://github.com/MiguelMedeiros/unforgit/commit/0633053008ff306f2258ff2aea87a599bbb77955))

## [0.11.43](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.42...v0.11.43) (2026-11-17)


### Bug Fixes

* **dashboard:** bound remote memory proxy requests so a stalled remote cannot hang routes ([#218](https://github.com/MiguelMedeiros/unforgit/issues/218)) ([197024d](https://github.com/MiguelMedeiros/unforgit/commit/197024d0310d08ce0b4f5a2fc5e2724bb005b26d))
* **dashboard:** reject unknown sync conflictResolution instead of overwriting local edits ([#216](https://github.com/MiguelMedeiros/unforgit/issues/216)) ([f7f7063](https://github.com/MiguelMedeiros/unforgit/commit/f7f70633bb02f94db278c1ce1c323b0021c38166))
* **deps:** bump next to 16.4.5 for GHSA-mfr8-8qww-v76h ([#219](https://github.com/MiguelMedeiros/unforgit/issues/219)) ([d97be15](https://github.com/MiguelMedeiros/unforgit/commit/d97be15e79501229b0152ca32b5f73f85b75f862))

## [0.11.42](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.41...v0.11.42) (2026-11-13)


### Bug Fixes

* **dashboard:** refuse to promote non-active or already shared memories ([#213](https://github.com/MiguelMedeiros/unforgit/issues/213)) ([6037b66](https://github.com/MiguelMedeiros/unforgit/commit/6037b66be7fa7807f01c6a0318841915342655f9))
* **deps:** patch hono and @hono/node-server advisories ([#215](https://github.com/MiguelMedeiros/unforgit/issues/215)) ([b399380](https://github.com/MiguelMedeiros/unforgit/commit/b3993805a00e6e08cb4859fcbf17c43588492d3b))

## [0.11.41](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.40...v0.11.41) (2026-11-12)


### Bug Fixes

* **dashboard:** validate memory create, delete and deprecate request bodies ([#211](https://github.com/MiguelMedeiros/unforgit/issues/211)) ([4e39681](https://github.com/MiguelMedeiros/unforgit/commit/4e39681f1461482f80ec0ac4268cf9f62e7b8fec))

## [0.11.40](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.39...v0.11.40) (2026-11-10)


### Bug Fixes

* **dashboard:** validate consolidation execute and revert request bodies ([#209](https://github.com/MiguelMedeiros/unforgit/issues/209)) ([cd8a3ff](https://github.com/MiguelMedeiros/unforgit/commit/cd8a3ff095bf910a84cc71273064255297d78425))

## [0.11.39](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.38...v0.11.39) (2026-11-08)


### Bug Fixes

* **dashboard:** encode sync scope query params and ignore invalid lastSyncAt ([#206](https://github.com/MiguelMedeiros/unforgit/issues/206)) ([9b74b22](https://github.com/MiguelMedeiros/unforgit/commit/9b74b2250e3d7f85bcb639b5ac9d8cb2c5ed30e2))
* **dashboard:** validate supersede replacement before mutating memory ([#208](https://github.com/MiguelMedeiros/unforgit/issues/208)) ([5a9e97f](https://github.com/MiguelMedeiros/unforgit/commit/5a9e97ff0b130f717711181e8aecb9bf03ecefd5))

## [0.11.38](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.37...v0.11.38) (2026-11-04)


### Bug Fixes

* **admin:** encode org, repo, and id path segments in admin API proxies ([#204](https://github.com/MiguelMedeiros/unforgit/issues/204)) ([792ac00](https://github.com/MiguelMedeiros/unforgit/commit/792ac0095045c4d310f1d2a228f6b565082238e8))

## [0.11.37](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.36...v0.11.37) (2026-11-04)


### Bug Fixes

* **dashboard:** validate numeric query params on stats, suggestions, and consolidation routes ([#202](https://github.com/MiguelMedeiros/unforgit/issues/202)) ([e7a827d](https://github.com/MiguelMedeiros/unforgit/commit/e7a827d4392c19c7b515bf508d997c5a7ffc41d3))

## [0.11.36](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.35...v0.11.36) (2026-11-02)


### Bug Fixes

* **dashboard:** reject invalid limit/offset in memories and timeline routes ([#200](https://github.com/MiguelMedeiros/unforgit/issues/200)) ([22f2fc1](https://github.com/MiguelMedeiros/unforgit/commit/22f2fc1f17205f2718d1220b0a1922366d94022c))

## [0.11.35](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.34...v0.11.35) (2026-10-31)


### Bug Fixes

* **deps:** patch minimatch GHSA-g3hv-75wg-m249 ([#198](https://github.com/MiguelMedeiros/unforgit/issues/198)) ([b0a313e](https://github.com/MiguelMedeiros/unforgit/commit/b0a313ed5c80a52a05a07672523d1eb52a6ba4ac))

## [0.11.34](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.33...v0.11.34) (2026-10-29)


### Bug Fixes

* **dashboard:** bound remote and OpenAI health probes with a timeout ([#196](https://github.com/MiguelMedeiros/unforgit/issues/196)) ([4a6eb7c](https://github.com/MiguelMedeiros/unforgit/commit/4a6eb7c87fcc7dbdeeaa49cfefe69163f94b2279))

## [0.11.33](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.32...v0.11.33) (2026-10-28)


### Bug Fixes

* **deps:** patch qs GHSA-6pq8-jhm2-2vcw ([#194](https://github.com/MiguelMedeiros/unforgit/issues/194)) ([ff44407](https://github.com/MiguelMedeiros/unforgit/commit/ff4440712cf2f902af1eee47b0c31853909e5294))
* **search:** treat FTS5 operator keywords in queries as plain words ([#192](https://github.com/MiguelMedeiros/unforgit/issues/192)) ([d0051ef](https://github.com/MiguelMedeiros/unforgit/commit/d0051ef1ce0fcf68f595068a15b4346c549bb5b8))

## [0.11.32](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.31...v0.11.32) (2026-10-26)


### Bug Fixes

* **deps:** patch zod, body-parser, fast-uri, ip-address and fastify advisories ([#190](https://github.com/MiguelMedeiros/unforgit/issues/190)) ([c8ac29f](https://github.com/MiguelMedeiros/unforgit/commit/c8ac29f3d17e8a761697ab389524a0313aa430c0))

## [0.11.31](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.30...v0.11.31) (2026-10-25)


### Bug Fixes

* **deps:** patch Next.js unauthenticated RCE advisories ([05a9279](https://github.com/MiguelMedeiros/unforgit/commit/05a92797b61ca03c2e5a7914ba892c60aa512ed0))
* **deps:** patch Next.js unauthenticated RCE advisories ([978f705](https://github.com/MiguelMedeiros/unforgit/commit/978f705b284032405f7ef3a393a353334aa00a18))

## [0.11.30](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.29...v0.11.30) (2026-10-21)


### Bug Fixes

* **deps:** patch hono and vite security advisories ([d2151de](https://github.com/MiguelMedeiros/unforgit/commit/d2151deb0ee70f26116f19a5683625bee96a623e))
* **deps:** patch hono and vite security advisories ([4f86d33](https://github.com/MiguelMedeiros/unforgit/commit/4f86d33aeab84c369a8925bc3168731c49c4df1e))

## [0.11.29](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.28...v0.11.29) (2026-10-19)


### Bug Fixes

* **cli:** bound doctor and auth status remote probes with a timeout ([b883396](https://github.com/MiguelMedeiros/unforgit/commit/b883396ca4fedb15f3feccc32882eb981202ff9a))

## [0.11.28](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.27...v0.11.28) (2026-10-17)


### Bug Fixes

* **api:** return full snapshot on sync pull without since ([ed37490](https://github.com/MiguelMedeiros/unforgit/commit/ed37490193f122cde68be9919fad7d2a1a89c539))

## [0.11.27](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.26...v0.11.27) (2026-10-15)


### Bug Fixes

* **security:** encode memory IDs in dashboard remote proxy paths ([65db2c1](https://github.com/MiguelMedeiros/unforgit/commit/65db2c113489b1674bfccd39d393fd1cf9b58e98))

## [0.11.26](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.25...v0.11.26) (2026-10-14)


### Bug Fixes

* **dashboard:** authenticate remote graph requests ([63fe120](https://github.com/MiguelMedeiros/unforgit/commit/63fe120ccecf1e1d0f7f17a5835432fad1582122))
* **dashboard:** authenticate remote graph requests ([a36e319](https://github.com/MiguelMedeiros/unforgit/commit/a36e319fb5983135d1bda022cfa94a48f58ba958))

## [0.11.25](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.24...v0.11.25) (2026-10-13)


### Bug Fixes

* **dashboard:** report rejected remote sync responses instead of silent success ([6402d7c](https://github.com/MiguelMedeiros/unforgit/commit/6402d7c97afd03df8f28117f3d0a41110df99e70))

## [0.11.24](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.23...v0.11.24) (2026-10-11)


### Bug Fixes

* **dashboard:** authenticate remote API calls from memory routes ([7e7a1d9](https://github.com/MiguelMedeiros/unforgit/commit/7e7a1d9cf574d72e696da168175bde0e64688d9e))
* **dashboard:** authenticate remote API calls from memory routes ([f17f7d4](https://github.com/MiguelMedeiros/unforgit/commit/f17f7d43b012e77d08499343d8c4c2956a39575c))

## [0.11.23](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.22...v0.11.23) (2026-10-09)


### Bug Fixes

* **security:** block DNS-rebinding access to the local dashboard API ([7ac6239](https://github.com/MiguelMedeiros/unforgit/commit/7ac62396cae2c25460d9aca0286de17d78af2b9b))
* **security:** block DNS-rebinding access to the local dashboard API ([ad40bf7](https://github.com/MiguelMedeiros/unforgit/commit/ad40bf75584282ecaf580da3627b24e5dec9651e))

## [0.11.22](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.21...v0.11.22) (2026-10-08)


### Bug Fixes

* **security:** block cross-site mutations on the local dashboard API ([dae6661](https://github.com/MiguelMedeiros/unforgit/commit/dae6661f15561ab1fc91e2fd51e77a89397b0e05))
* **security:** block cross-site mutations on the local dashboard API ([1bcfd50](https://github.com/MiguelMedeiros/unforgit/commit/1bcfd502b7136ba0e34d67417af8195c6d44421f))
* **security:** patch proxy-addr, MCP SDK, Next.js, sharp and source-map-js advisories ([9af9de6](https://github.com/MiguelMedeiros/unforgit/commit/9af9de65ec1faba26d171866639a8f5d7f38b9ac))
* **security:** patch proxy-addr, MCP SDK, Next.js, sharp and source-map-js advisories ([d5ecbda](https://github.com/MiguelMedeiros/unforgit/commit/d5ecbda00c86173d6419f3e3e3bbecba470a58e9))

## [0.11.21](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.20...v0.11.21) (2026-10-02)


### Bug Fixes

* **deps:** patch Next.js RCE and fastify validation advisories ([6ab79cb](https://github.com/MiguelMedeiros/unforgit/commit/6ab79cbff185740c1c741ec993149a4773386562))

## [0.11.20](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.19...v0.11.20) (2026-09-30)


### Bug Fixes

* **deps:** bump brace-expansion override to 5.0.12 ([86071c2](https://github.com/MiguelMedeiros/unforgit/commit/86071c2ae13297e321bf311981b83fefdb3ad651))

## [0.11.19](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.18...v0.11.19) (2026-09-29)


### Bug Fixes

* **deps:** patch fast-uri and ip-address advisories ([b8545b9](https://github.com/MiguelMedeiros/unforgit/commit/b8545b90ea09ba2dd7a1f1b9fd2e8d830190efb7))

## [0.11.18](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.17...v0.11.18) (2026-09-27)


### Bug Fixes

* **security:** keep OAuth tokens out of callback URLs ([7000f5a](https://github.com/MiguelMedeiros/unforgit/commit/7000f5addef0cc27d5dfddb5e79c7d0295c2cce8))

## [0.11.17](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.16...v0.11.17) (2026-09-25)


### Bug Fixes

* **ci:** publish npm from immutable release tag ([edf9333](https://github.com/MiguelMedeiros/unforgit/commit/edf93335bb6644d8b6ef5d6cf3eeae0431bb3bd8))

## [0.11.16](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.15...v0.11.16) (2026-09-24)


### Bug Fixes

* **ci:** remove deprecated Node action runtime ([199d9a5](https://github.com/MiguelMedeiros/unforgit/commit/199d9a5bbf4b8aa7c6b44abcfe014ed5e1e1934f))

## [0.11.15](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.14...v0.11.15) (2026-09-23)


### Bug Fixes

* **ci:** keep MCP stdin open during publish verification ([dbc531c](https://github.com/MiguelMedeiros/unforgit/commit/dbc531c5c3679f25b94939ef1dfc14e2b5a39f61))
* **ci:** keep MCP stdin open during publish verification ([c649903](https://github.com/MiguelMedeiros/unforgit/commit/c6499036bfc6e7c322393914244f4b39549db68b))
* **security:** scope remote pin writes ([3e905de](https://github.com/MiguelMedeiros/unforgit/commit/3e905de197af3d070c4a6c76b6be15ffb2aa52ec))
* **security:** scope remote pin writes ([3c2d88b](https://github.com/MiguelMedeiros/unforgit/commit/3c2d88b734a124baaca2c9fa06096d5042822f23))

## [0.11.14](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.13...v0.11.14) (2026-09-22)


### Bug Fixes

* **security:** bind GitHub OAuth callbacks to the initiating browser and fail publication verification when the MCP binary crashes ([32b66c0](https://github.com/MiguelMedeiros/unforgit/commit/32b66c0d5b2953ba83e041c6d9cd6d2d61da2a64))

## [0.11.13](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.12...v0.11.13) (2026-09-21)


### Bug Fixes

* **security:** scope remote deletion writes ([#143](https://github.com/MiguelMedeiros/unforgit/issues/143)) ([fdc0fed](https://github.com/MiguelMedeiros/unforgit/commit/fdc0fedff05093734eada75e7846497cdf014d02))
* **security:** scope remote deprecation writes ([#145](https://github.com/MiguelMedeiros/unforgit/issues/145)) ([21c7af5](https://github.com/MiguelMedeiros/unforgit/commit/21c7af5724fece587d2f321ce221825db0eb5bce))
* **security:** scope remote supersede writes ([#147](https://github.com/MiguelMedeiros/unforgit/issues/147)) ([bb02c02](https://github.com/MiguelMedeiros/unforgit/commit/bb02c020371664776baea6ac06de0d1215c6bf0c))
* **sync:** push local deletion tombstones ([#146](https://github.com/MiguelMedeiros/unforgit/issues/146)) ([e1006f1](https://github.com/MiguelMedeiros/unforgit/commit/e1006f180ba7637a1dff364b3656b90db92fa6ef))

## [0.11.12](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.11...v0.11.12) (2026-09-17)


### Bug Fixes

* **auth:** serialize account credential revocation ([#141](https://github.com/MiguelMedeiros/unforgit/issues/141)) ([8f53f19](https://github.com/MiguelMedeiros/unforgit/commit/8f53f1935318ad35cd8a39dafa765a545b4e6133))

## [0.11.11](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.10...v0.11.11) (2026-09-16)


### Bug Fixes

* **security:** revoke stale GitHub repository access ([#139](https://github.com/MiguelMedeiros/unforgit/issues/139)) ([93ba04e](https://github.com/MiguelMedeiros/unforgit/commit/93ba04e08cf24322ab196fb7391f6a1cc39970ac))

## [0.11.10](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.9...v0.11.10) (2026-09-15)


### Bug Fixes

* **api:** enforce hard-delete scope atomically ([#136](https://github.com/MiguelMedeiros/unforgit/issues/136)) ([b1380e2](https://github.com/MiguelMedeiros/unforgit/commit/b1380e2b04a7be8a11aad30412302d940cf928b1))
* **cli:** restore remote sync pull ([#138](https://github.com/MiguelMedeiros/unforgit/issues/138)) ([ca5e9ef](https://github.com/MiguelMedeiros/unforgit/commit/ca5e9efabd49911e0a3e306be0fee9f8d532333e))

## [0.11.9](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.8...v0.11.9) (2026-09-14)


### Bug Fixes

* **sync:** preserve newer local conflict data ([#134](https://github.com/MiguelMedeiros/unforgit/issues/134)) ([92a6682](https://github.com/MiguelMedeiros/unforgit/commit/92a66829e90531e922e9d9df0100206328bd6b0b))

## [0.11.8](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.7...v0.11.8) (2026-09-13)


### Bug Fixes

* **cli:** bind legacy web dashboard to loopback ([#132](https://github.com/MiguelMedeiros/unforgit/issues/132)) ([6184c16](https://github.com/MiguelMedeiros/unforgit/commit/6184c16fac8124ef61bf97cbf4b50bd8e07ae4ef))

## [0.11.7](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.6...v0.11.7) (2026-09-11)


### Bug Fixes

* **api:** close sync push scope race ([#130](https://github.com/MiguelMedeiros/unforgit/issues/130)) ([31c697f](https://github.com/MiguelMedeiros/unforgit/commit/31c697ff762395f981e8805e394e0f6aeb6cf4c2))

## [0.11.6](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.5...v0.11.6) (2026-09-10)


### Bug Fixes

* **db:** make remote reset atomic ([8a37bd6](https://github.com/MiguelMedeiros/unforgit/commit/8a37bd61c63e9597c24c75563965b0aec421e9c4))

## [0.11.5](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.4...v0.11.5) (2026-09-09)


### Bug Fixes

* **api:** prevent cross-repository memory overwrite ([#126](https://github.com/MiguelMedeiros/unforgit/issues/126)) ([0d3ad6e](https://github.com/MiguelMedeiros/unforgit/commit/0d3ad6e1588aeb6b3a588b4311798bd7e37a609f))

## [0.11.4](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.3...v0.11.4) (2026-09-09)


### Bug Fixes

* **security:** patch dependency advisories ([#125](https://github.com/MiguelMedeiros/unforgit/issues/125)) ([2d1d763](https://github.com/MiguelMedeiros/unforgit/commit/2d1d763cff4a167cbd5abf652e9ced56b437c62c))
* **website:** make Docker installs reproducible ([#123](https://github.com/MiguelMedeiros/unforgit/issues/123)) ([0a8c957](https://github.com/MiguelMedeiros/unforgit/commit/0a8c95710953e1cfc96c552f6ad6b027f7098927))

## [0.11.3](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.2...v0.11.3) (2026-09-07)


### Bug Fixes

* **api:** report failed account deletion ([545717e](https://github.com/MiguelMedeiros/unforgit/commit/545717e4174724bf1fbef89913d135957983227f))
* **sync:** preserve lifecycle updates during push ([124cfd8](https://github.com/MiguelMedeiros/unforgit/commit/124cfd8b70b6e68972de09b284f347b7952d28ad))

## [0.11.2](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.1...v0.11.2) (2026-09-04)


### Bug Fixes

* **security:** prevent repository-scoped API keys from gaining organization-wide access ([#118](https://github.com/MiguelMedeiros/unforgit/issues/118)) ([706360a](https://github.com/MiguelMedeiros/unforgit/commit/706360acca09a7673f6e61bee6c79fb6ba69e69a))
* **deps:** patch the `fflate` ZIP64 denial-of-service advisory ([#118](https://github.com/MiguelMedeiros/unforgit/issues/118)) ([706360a](https://github.com/MiguelMedeiros/unforgit/commit/706360acca09a7673f6e61bee6c79fb6ba69e69a))

## [0.11.1](https://github.com/MiguelMedeiros/unforgit/compare/v0.11.0...v0.11.1) (2026-09-03)


### Bug Fixes

* close access revocation races ([c97815d](https://github.com/MiguelMedeiros/unforgit/commit/c97815d172f6fe3aef22ee09dfc12f5efdc64fbd))
* **deps:** patch browserslist and mysql2 advisories ([37d5c72](https://github.com/MiguelMedeiros/unforgit/commit/37d5c7285aedd8cde892b0b55bbaae4797297f2c))
* **deps:** patch fast-uri advisories ([3714a2e](https://github.com/MiguelMedeiros/unforgit/commit/3714a2e73a47f13d7ad4cfc170464f3e7490a3d7))
* **deps:** patch newly disclosed advisories ([#117](https://github.com/MiguelMedeiros/unforgit/issues/117)) ([a9b5757](https://github.com/MiguelMedeiros/unforgit/commit/a9b575739a07791fc4848fa7fd2b64695465fc61))
* harden access refresh and SQLite writes ([921d1f3](https://github.com/MiguelMedeiros/unforgit/commit/921d1f3c1355d2814571543978d4ddbca9d1e766))
* harden user credentials and SQLite writes ([a95acd3](https://github.com/MiguelMedeiros/unforgit/commit/a95acd3217420c7a60a82ad88b75e9737c3022f9))
* **security:** avoid unsafe OAuth access revocation ([5b4ce0b](https://github.com/MiguelMedeiros/unforgit/commit/5b4ce0ba9818008af9e81c65811fa8da9aa0ce08))
* **security:** enforce admin consolidation scope ([#114](https://github.com/MiguelMedeiros/unforgit/issues/114)) ([c491987](https://github.com/MiguelMedeiros/unforgit/commit/c4919879d812fe5bafdc938a23eca6d065abfbea))

## [0.11.0](https://github.com/MiguelMedeiros/unforgit/compare/v0.10.1...v0.11.0) (2026-08-31)


### Features

* **cli:** use built-in SQLite ([#109](https://github.com/MiguelMedeiros/unforgit/issues/109)) ([897991d](https://github.com/MiguelMedeiros/unforgit/commit/897991d630c17462dbb3a5a45b066e93201dd3a1))


### Bug Fixes

* **curation:** harden review workflow ([#111](https://github.com/MiguelMedeiros/unforgit/issues/111)) ([8b9e65d](https://github.com/MiguelMedeiros/unforgit/commit/8b9e65d3c74ce75b11dc197dba3db998b7d6c07d))

## [0.10.1](https://github.com/MiguelMedeiros/unforgit/compare/v0.10.0...v0.10.1) (2026-08-31)


### Bug Fixes

* **api:** validate delete request body ([#107](https://github.com/MiguelMedeiros/unforgit/issues/107)) ([2a2f5fe](https://github.com/MiguelMedeiros/unforgit/commit/2a2f5fe907ac7ffb5c9e2a0ecc8bba23a9e81995))
* **lint:** ignore generated agent worktrees ([#110](https://github.com/MiguelMedeiros/unforgit/issues/110)) ([d9cf19e](https://github.com/MiguelMedeiros/unforgit/commit/d9cf19e764e615bf7f3cabbed0406d435372f4f2))
* **lint:** remove recurring React warnings ([#112](https://github.com/MiguelMedeiros/unforgit/issues/112)) ([cca0bb6](https://github.com/MiguelMedeiros/unforgit/commit/cca0bb66a8bf48597d19666e5f8f8021acd9c65d))

## [0.10.0](https://github.com/MiguelMedeiros/unforgit/compare/v0.9.3...v0.10.0) (2026-08-29)


### Features

* add Claude Code plugin marketplace ([5c0cb7e](https://github.com/MiguelMedeiros/unforgit/commit/5c0cb7eec2f1ed1d310086971cb87676522fc205))
* add Cline Roo Codex OpenCode integrations ([c75bf2e](https://github.com/MiguelMedeiros/unforgit/commit/c75bf2edef6f6cee3da3e0f96fd37df45bda7a4e))
* add Hermes Unforgit memory skill ([f5d7366](https://github.com/MiguelMedeiros/unforgit/commit/f5d736625ba28d438ff2ddd87f233960de900ab7))
* **cli:** add Kilo Code integration ([#73](https://github.com/MiguelMedeiros/unforgit/issues/73)) ([2ee0123](https://github.com/MiguelMedeiros/unforgit/commit/2ee01233f6094165631b9f66e54eaa13fcf9fba2))


### Bug Fixes

* **api:** authorize API key management ([#96](https://github.com/MiguelMedeiros/unforgit/issues/96)) ([bdad42a](https://github.com/MiguelMedeiros/unforgit/commit/bdad42a97b15e551f6a6e71679013c8b698c166b))
* **api:** authorize auto-consolidation ([#89](https://github.com/MiguelMedeiros/unforgit/issues/89)) ([eb10a36](https://github.com/MiguelMedeiros/unforgit/commit/eb10a36cb61d020a68eb29d56e1b75a8d6ffeafb))
* **api:** authorize destructive repository reset ([#82](https://github.com/MiguelMedeiros/unforgit/issues/82)) ([6a0e033](https://github.com/MiguelMedeiros/unforgit/commit/6a0e033a67764aab6230de07fb8537aa58f544d7))
* **api:** authorize lifecycle maintenance ([#86](https://github.com/MiguelMedeiros/unforgit/issues/86)) ([58e7f39](https://github.com/MiguelMedeiros/unforgit/commit/58e7f39d688aecc97272681ac622bc00b148bbcc))
* **api:** authorize link operations ([#95](https://github.com/MiguelMedeiros/unforgit/issues/95)) ([e0a8faf](https://github.com/MiguelMedeiros/unforgit/commit/e0a8fafda92060cef4b87b623f6cffa69cb1b97e))
* **api:** authorize memory consolidation ([#88](https://github.com/MiguelMedeiros/unforgit/issues/88)) ([a2b1084](https://github.com/MiguelMedeiros/unforgit/commit/a2b1084a094723e41c479b5bd4d91e2a600686cf))
* **api:** authorize memory creation ([#94](https://github.com/MiguelMedeiros/unforgit/issues/94)) ([2bac2de](https://github.com/MiguelMedeiros/unforgit/commit/2bac2def8fe8c73f1c5546043ccbb0a6c3594864))
* **api:** authorize memory curation ([#98](https://github.com/MiguelMedeiros/unforgit/issues/98)) ([2df09db](https://github.com/MiguelMedeiros/unforgit/commit/2df09db9053bdd43726252515ad404c7ed789c90))
* **api:** authorize memory deletion ([#83](https://github.com/MiguelMedeiros/unforgit/issues/83)) ([2cc512a](https://github.com/MiguelMedeiros/unforgit/commit/2cc512ae75c36a033676e098038f26a675a61acc))
* **api:** authorize memory reads ([#90](https://github.com/MiguelMedeiros/unforgit/issues/90)) ([bc20d76](https://github.com/MiguelMedeiros/unforgit/commit/bc20d761de668617b73694854eeebe042b15904f))
* **api:** authorize memory recall ([#92](https://github.com/MiguelMedeiros/unforgit/issues/92)) ([4863766](https://github.com/MiguelMedeiros/unforgit/commit/48637662670f10d15d4e5d9f240daee91c4e944e))
* **api:** authorize organization API key creation ([#84](https://github.com/MiguelMedeiros/unforgit/issues/84)) ([d93edc8](https://github.com/MiguelMedeiros/unforgit/commit/d93edc840d2c68d5559e23ca47daae2ca48da96c))
* **api:** authorize repository insight routes ([#99](https://github.com/MiguelMedeiros/unforgit/issues/99)) ([bf8c6bd](https://github.com/MiguelMedeiros/unforgit/commit/bf8c6bdecf044ada816e04cbae1a2627e66e78b2))
* **api:** authorize sync operations ([#91](https://github.com/MiguelMedeiros/unforgit/issues/91)) ([40e3997](https://github.com/MiguelMedeiros/unforgit/commit/40e3997e69ebeacb74adcdf3c38b1228faa69687))
* **api:** authorize sync push targets ([#101](https://github.com/MiguelMedeiros/unforgit/issues/101)) ([171dda4](https://github.com/MiguelMedeiros/unforgit/commit/171dda4a78ca77359d8dc6b6c0438817f2bab837))
* **api:** authorize sync tombstone targets ([#100](https://github.com/MiguelMedeiros/unforgit/issues/100)) ([8ada495](https://github.com/MiguelMedeiros/unforgit/commit/8ada4952cc0c1ffe81bfa58e1b5353400ebde28a))
* **api:** reject missing API key request body ([76accde](https://github.com/MiguelMedeiros/unforgit/commit/76accdecf021531f2b12410435a4ee45605766e4))
* **api:** reject missing link request bodies ([45d569d](https://github.com/MiguelMedeiros/unforgit/commit/45d569d563046e44fe42f6efa413e4a8b22a1099))
* **api:** reject missing sync push body ([4ab0c00](https://github.com/MiguelMedeiros/unforgit/commit/4ab0c00639dc88c35c14a38d350ab5369c700167))
* **api:** reject missing tombstone body ([421f5f0](https://github.com/MiguelMedeiros/unforgit/commit/421f5f04954008b5035c6e088451412be7cfcbdd))
* **api:** revoke stale admin sessions ([#104](https://github.com/MiguelMedeiros/unforgit/issues/104)) ([df38b9e](https://github.com/MiguelMedeiros/unforgit/commit/df38b9eaf29d0c88707af7f1f094e829ef6224d0))
* **api:** validate admin stats query parameters ([846a2d7](https://github.com/MiguelMedeiros/unforgit/commit/846a2d7802fde66bd1183a339ca48ba9920c1ce1))
* **api:** validate log query inputs ([#103](https://github.com/MiguelMedeiros/unforgit/issues/103)) ([8ae268e](https://github.com/MiguelMedeiros/unforgit/commit/8ae268ea17621dcee62307146e7e02a6bdd1812f))
* **api:** validate memory pagination parameters ([5c22d93](https://github.com/MiguelMedeiros/unforgit/commit/5c22d930de8e2691e18463d98f6b61f5bc743f17))
* **api:** validate sync inputs ([#102](https://github.com/MiguelMedeiros/unforgit/issues/102)) ([4e21be3](https://github.com/MiguelMedeiros/unforgit/commit/4e21be3cb3fea87e5a401cc256890505e11a856c))
* **auth:** authorize user API key scopes ([608a584](https://github.com/MiguelMedeiros/unforgit/commit/608a584ae5b91f7299d724433b203bca1773d1c7))
* **deps:** patch brace expansion memory DoS ([#81](https://github.com/MiguelMedeiros/unforgit/issues/81)) ([155bd5f](https://github.com/MiguelMedeiros/unforgit/commit/155bd5f2be6f6d60def199dd659968e72706d5bf))
* **deps:** patch deepmerge cycle denial of service ([#97](https://github.com/MiguelMedeiros/unforgit/issues/97)) ([bdf2805](https://github.com/MiguelMedeiros/unforgit/commit/bdf2805f6577c53465a26b32de842d5d31b5a116))
* **deps:** patch find-my-way HTTP/2 DoS ([#78](https://github.com/MiguelMedeiros/unforgit/issues/78)) ([462766b](https://github.com/MiguelMedeiros/unforgit/commit/462766be9c689118fea9bef883281a4041ea1b82))
* **deps:** patch js-yaml ordered-map DoS ([#87](https://github.com/MiguelMedeiros/unforgit/issues/87)) ([2323122](https://github.com/MiguelMedeiros/unforgit/commit/23231229071e4178aeb4811546cdd1ff5614d035))
* **deps:** patch nanoid zero-size denial of service ([#93](https://github.com/MiguelMedeiros/unforgit/issues/93)) ([b558931](https://github.com/MiguelMedeiros/unforgit/commit/b5589315b31dd0ca441aa00e3cdcea0f020e9fa2))
* **deps:** patch newly disclosed security advisories ([#76](https://github.com/MiguelMedeiros/unforgit/issues/76)) ([f33fbb1](https://github.com/MiguelMedeiros/unforgit/commit/f33fbb1f037354eed4da231cc50ed5b42dd797c3))
* **deps:** patch Next.js security advisories ([#77](https://github.com/MiguelMedeiros/unforgit/issues/77)) ([713a205](https://github.com/MiguelMedeiros/unforgit/commit/713a2050a02f45ed4c79682994d7b6370c8985d5))
* **deps:** patch PostCSS source map disclosure ([#79](https://github.com/MiguelMedeiros/unforgit/issues/79)) ([c0a987d](https://github.com/MiguelMedeiros/unforgit/commit/c0a987ddf4b5e7c1c9e0ac158f32aa7c378eebe6))
* **deps:** patch security advisories and api runtime ([#75](https://github.com/MiguelMedeiros/unforgit/issues/75)) ([dbeba92](https://github.com/MiguelMedeiros/unforgit/commit/dbeba92b4a850f1fe008b5440651bb07578408cb))
* **docker:** pin compatible pnpm version ([#74](https://github.com/MiguelMedeiros/unforgit/issues/74)) ([8168712](https://github.com/MiguelMedeiros/unforgit/commit/816871267b92e09b8e60fef48058453eb5294fdb))
* preserve consolidation sources and patch advisories ([#80](https://github.com/MiguelMedeiros/unforgit/issues/80)) ([544bbf8](https://github.com/MiguelMedeiros/unforgit/commit/544bbf8a90432fa74aa44a2a03f87be5fd00dfc2))
* preserve sync conflicts and patch advisories ([#85](https://github.com/MiguelMedeiros/unforgit/issues/85)) ([e1cbef1](https://github.com/MiguelMedeiros/unforgit/commit/e1cbef117b39ebb49161588ea6d4cc2934893e1d))
* restart postgres unless stopped ([695edcc](https://github.com/MiguelMedeiros/unforgit/commit/695edcc5c79f4a3a22d2e270663454fa4297303e))
* revoke credentials after access removal ([#105](https://github.com/MiguelMedeiros/unforgit/issues/105)) ([d0c05f6](https://github.com/MiguelMedeiros/unforgit/commit/d0c05f65434aefe4970ce42e6ef721e7d6f13fb1))

## [0.9.3](https://github.com/MiguelMedeiros/unforgit/compare/v0.9.2...v0.9.3) (2026-07-08)


### Bug Fixes

* **api:** handle missing user api key body ([290ca12](https://github.com/MiguelMedeiros/unforgit/commit/290ca12eda70e8a0021c5b527ccadeb994010ee2))

## [0.9.2](https://github.com/MiguelMedeiros/unforgit/compare/v0.9.1...v0.9.2) (2026-07-06)


### Bug Fixes

* **api:** validate stats numeric query params ([955b386](https://github.com/MiguelMedeiros/unforgit/commit/955b3866e0e6026dd9efe4608d9fceb93ed448de))

## [0.9.1](https://github.com/MiguelMedeiros/unforgit/compare/v0.9.0...v0.9.1) (2026-07-05)


### Bug Fixes

* **website:** improve mobile bridge and dashboard sections ([726bdc0](https://github.com/MiguelMedeiros/unforgit/commit/726bdc0d07cf47d26fe27452d2c7c4c44f6df4b9))
* **website:** simplify mobile navigation ([feaca8e](https://github.com/MiguelMedeiros/unforgit/commit/feaca8e3d0993997fde2450dd2ed0f471757a61d))
* **website:** tighten mobile intro spacing ([67943a7](https://github.com/MiguelMedeiros/unforgit/commit/67943a77d96fef698b8734e1b6b0db08854ad194))

## [0.9.0](https://github.com/MiguelMedeiros/unforgit/compare/v0.8.5...v0.9.0) (2026-07-05)


### Features

* add markdown memory bridge ([#68](https://github.com/MiguelMedeiros/unforgit/issues/68)) ([962ca4d](https://github.com/MiguelMedeiros/unforgit/commit/962ca4d003e236ef965643b9f0040d887ef0f6a6))


### Bug Fixes

* **api:** tolerate empty admin consolidation bodies ([c2d3ff8](https://github.com/MiguelMedeiros/unforgit/commit/c2d3ff827229e185853b4fdbfc18e16e5c98c67b))

## [0.8.5](https://github.com/MiguelMedeiros/unforgit/compare/v0.8.4...v0.8.5) (2026-07-02)


### Bug Fixes

* handle empty admin user request bodies ([833ca77](https://github.com/MiguelMedeiros/unforgit/commit/833ca77c06d02769afcf15e4c0cd2826d73f7510))

## [0.8.4](https://github.com/MiguelMedeiros/unforgit/compare/v0.8.3...v0.8.4) (2026-06-30)


### Bug Fixes

* **config:** reject malformed numeric options ([d962811](https://github.com/MiguelMedeiros/unforgit/commit/d9628111e7e5f6ae23007660fce3a55dafba2331))

## [0.8.3](https://github.com/MiguelMedeiros/unforgit/compare/v0.8.2...v0.8.3) (2026-06-28)


### Bug Fixes

* **db:** apply filters in remote FTS recall ([3aecb69](https://github.com/MiguelMedeiros/unforgit/commit/3aecb690b6aa58682f4f6c649a2e6f0b317ddc89))
* **web:** clarify activity heatmap scope ([b891a11](https://github.com/MiguelMedeiros/unforgit/commit/b891a11649ff549b3a35a433ddc2eb69e1327c30))

## [0.8.2](https://github.com/MiguelMedeiros/unforgit/compare/v0.8.1...v0.8.2) (2026-06-28)


### Bug Fixes

* **release:** republish after author attribution correction ([06a333c](https://github.com/MiguelMedeiros/unforgit/commit/06a333c6a9498298b243869478663fafbe56c27a))

## [0.8.1](https://github.com/MiguelMedeiros/unforgit/compare/v0.8.0...v0.8.1) (2026-06-28)


### Bug Fixes

* **website:** refresh audited dependency lockfile ([c49c55f](https://github.com/MiguelMedeiros/unforgit/commit/c49c55f5aa5cb66aa66628e360e44f22f18c21cc))

## [0.8.0](https://github.com/MiguelMedeiros/unforgit/compare/v0.7.8...v0.8.0) (2026-06-28)


### Features

* **web:** add reviewable curation dashboard actions ([4a30891](https://github.com/MiguelMedeiros/unforgit/commit/4a308912bfdb640280aa2b2edb76a4ecb7c81481))


### Bug Fixes

* encode remote client path identifiers ([e86ad1a](https://github.com/MiguelMedeiros/unforgit/commit/e86ad1aa2dbd2e20b8a6fb924eb9c95947a82b42))

## [0.7.8](https://github.com/MiguelMedeiros/unforgit/compare/v0.7.7...v0.7.8) (2026-06-24)


### Bug Fixes

* **core:** keep bearer credentials private ([2881deb](https://github.com/MiguelMedeiros/unforgit/commit/2881deb2519a3613d624a1021b33c3a6ba37b4cb))

## [0.7.7](https://github.com/MiguelMedeiros/unforgit/compare/v0.7.6...v0.7.7) (2026-06-22)


### Bug Fixes

* **api:** handle missing admin API key body ([f05cb20](https://github.com/MiguelMedeiros/unforgit/commit/f05cb20e0a4f1dd29e8eb472919763e787a60ba1))

## [0.7.6](https://github.com/MiguelMedeiros/unforgit/compare/v0.7.5...v0.7.6) (2026-06-21)


### Bug Fixes

* **api:** reject malformed admin bearer headers ([#56](https://github.com/MiguelMedeiros/unforgit/issues/56)) ([42fed8e](https://github.com/MiguelMedeiros/unforgit/commit/42fed8effb552d40d184002f4cbf22bd0d8158d6))

## [0.7.5](https://github.com/MiguelMedeiros/unforgit/compare/v0.7.4...v0.7.5) (2026-06-18)


### Bug Fixes

* **api:** tighten public auth route matching ([d8c36a3](https://github.com/MiguelMedeiros/unforgit/commit/d8c36a3b0525c56f712eeac8a4de9373f39ffea7))

## [0.7.4](https://github.com/MiguelMedeiros/unforgit/compare/v0.7.3...v0.7.4) (2026-06-16)


### Bug Fixes

* **auth:** reject malformed bearer headers ([a21425d](https://github.com/MiguelMedeiros/unforgit/commit/a21425db9852890a078b167e0cfbab6a680e5cbd))

## [0.7.3](https://github.com/MiguelMedeiros/unforgit/compare/v0.7.2...v0.7.3) (2026-06-16)


### Bug Fixes

* override vulnerable babel core dependency ([b06e05a](https://github.com/MiguelMedeiros/unforgit/commit/b06e05af07f0921a5c3181bcf0e4fc85277ce83f))

## [0.7.2](https://github.com/MiguelMedeiros/unforgit/compare/v0.7.1...v0.7.2) (2026-06-15)


### Bug Fixes

* **auth:** harden OAuth state validation ([0a2a526](https://github.com/MiguelMedeiros/unforgit/commit/0a2a526db03e71f8875e8c76f5e5be18632de857))

## [0.7.1](https://github.com/MiguelMedeiros/unforgit/compare/v0.7.0...v0.7.1) (2026-06-14)


### Bug Fixes

* **api:** validate GitHub OAuth state ([2a656d2](https://github.com/MiguelMedeiros/unforgit/commit/2a656d299386e0e7a9ccfb3527e5be08db6cb313))

## [0.7.0](https://github.com/MiguelMedeiros/unforgit/compare/v0.6.0...v0.7.0) (2026-06-14)


### Features

* add local-first embeddings ([#42](https://github.com/MiguelMedeiros/unforgit/issues/42)) ([d28088f](https://github.com/MiguelMedeiros/unforgit/commit/d28088fd7de46ad69b86e26909bc30b7f510d705))


### Bug Fixes

* clarify local memory versus remote API diagnostics ([#45](https://github.com/MiguelMedeiros/unforgit/issues/45)) ([71cf8dc](https://github.com/MiguelMedeiros/unforgit/commit/71cf8dc335fd0b91722c8fc325c3e9a7502d752b))
* guard embedding provider compatibility ([#44](https://github.com/MiguelMedeiros/unforgit/issues/44)) ([f4203d5](https://github.com/MiguelMedeiros/unforgit/commit/f4203d5be3b437e4f98db04a2f430d1368943434))
* override vulnerable esbuild dependency ([f061b8d](https://github.com/MiguelMedeiros/unforgit/commit/f061b8dcffa06e1f35dec8b5904057459cbffa75))

## [0.6.0](https://github.com/MiguelMedeiros/unforgit/compare/v0.5.6...v0.6.0) (2026-06-12)


### Features

* **cli:** back up before clearing embeddings ([#37](https://github.com/MiguelMedeiros/unforgit/issues/37)) ([6d3ed11](https://github.com/MiguelMedeiros/unforgit/commit/6d3ed11cbaef3e1caabc343a056c2116c607dc23))
* **cli:** back up before hard delete ([#40](https://github.com/MiguelMedeiros/unforgit/issues/40)) ([43a3a95](https://github.com/MiguelMedeiros/unforgit/commit/43a3a958fa6d1eb7e2463d639581752bfb948c0b))
* **cli:** clarify status sync JSON ([#39](https://github.com/MiguelMedeiros/unforgit/issues/39)) ([f21558b](https://github.com/MiguelMedeiros/unforgit/commit/f21558b72147cfcd71a8f808a60004b82953c9d6))
* **cli:** report embedding backfill results ([#38](https://github.com/MiguelMedeiros/unforgit/issues/38)) ([9e64c58](https://github.com/MiguelMedeiros/unforgit/commit/9e64c58d6af9d8af57f9d8c719708407238accf5))
* improve memory maturity diagnostics ([#34](https://github.com/MiguelMedeiros/unforgit/issues/34)) ([f36a803](https://github.com/MiguelMedeiros/unforgit/commit/f36a8032f27211382084fea7c9def85886f3fd1f))

## [0.5.6](https://github.com/MiguelMedeiros/unforgit/compare/v0.5.5...v0.5.6) (2026-06-11)


### Bug Fixes

* **ci:** retry npm install verification after publish ([d9eb9f9](https://github.com/MiguelMedeiros/unforgit/commit/d9eb9f943ee7ae8908afc78f5fde9a3262f0c1ea))
* **test:** reduce package binary smoke test flakiness ([b5e09ea](https://github.com/MiguelMedeiros/unforgit/commit/b5e09ea3eb8cbd8e7aa426741d7ccee58d488466))

## [0.5.5](https://github.com/MiguelMedeiros/unforgit/compare/v0.5.4...v0.5.5) (2026-06-11)


### Bug Fixes

* **security:** patch vulnerable dependencies ([#31](https://github.com/MiguelMedeiros/unforgit/issues/31)) ([c67f752](https://github.com/MiguelMedeiros/unforgit/commit/c67f75232d100233fe0941fe6d778dd214a560b0))

## [0.5.4](https://github.com/MiguelMedeiros/unforgit/compare/v0.5.3...v0.5.4) (2026-06-11)


### Bug Fixes

* **cli:** bundle internal packages for npm install ([246b27d](https://github.com/MiguelMedeiros/unforgit/commit/246b27dace64baf75c8ca0a2676f3e89f7916abf))
* **cli:** keep workspace packages as build dependencies ([eb85159](https://github.com/MiguelMedeiros/unforgit/commit/eb851599c008e1e954d3aa07b05d01f6d5b6a9da))
* **test:** build package smoke dependencies serially ([b7f1863](https://github.com/MiguelMedeiros/unforgit/commit/b7f1863927c06a78977c72183075c47ed6167928))

## [0.5.3](https://github.com/MiguelMedeiros/unforgit/compare/v0.5.2...v0.5.3) (2026-06-11)


### Bug Fixes

* **ci:** publish workspace packages before cli ([3e5b98a](https://github.com/MiguelMedeiros/unforgit/commit/3e5b98ab68bf4e1dae06a478864ecacee6eec9ab))

## [0.5.2](https://github.com/MiguelMedeiros/unforgit/compare/v0.5.1...v0.5.2) (2026-06-11)


### Bug Fixes

* **cli:** publish mcp binary with npm package ([578e77f](https://github.com/MiguelMedeiros/unforgit/commit/578e77fe807143fdf48fe35e52ce883915bf9a61))

## [0.5.1](https://github.com/MiguelMedeiros/unforgit/compare/v0.5.0...v0.5.1) (2026-06-11)


### Bug Fixes

* **website:** derive footer version from package metadata ([298ae75](https://github.com/MiguelMedeiros/unforgit/commit/298ae75777ba8183c10b1c5f884dbe3040857825))
* **website:** size command blocks to content ([3b6a739](https://github.com/MiguelMedeiros/unforgit/commit/3b6a739da17cf1710cd9ca6a83263779d2d8e01b))

## [0.5.0](https://github.com/MiguelMedeiros/unforgit/compare/v0.4.0...v0.5.0) (2026-06-10)


### Features

* add reviewable curation suggestions ([0427bf0](https://github.com/MiguelMedeiros/unforgit/commit/0427bf0b8c1191df3aa92d738e6196c270bcc3ef))

## [0.4.0](https://github.com/MiguelMedeiros/unforgit/compare/v0.3.2...v0.4.0) (2026-06-10)


### Features

* **cli:** add safe local dashboard command ([c160181](https://github.com/MiguelMedeiros/unforgit/commit/c1601812e7f1c1e536fef631a2f1e4cf4a6c6011))
* **web:** surface memory graph health ([cc8cf30](https://github.com/MiguelMedeiros/unforgit/commit/cc8cf3071de90d8576d112651f24a6c36f73e6b7))

## [0.3.2](https://github.com/MiguelMedeiros/unforgit/compare/v0.3.1...v0.3.2) (2026-06-10)


### Bug Fixes

* **cli:** add repository metadata for provenance publish ([0af1144](https://github.com/MiguelMedeiros/unforgit/commit/0af114406510e429e9a292afe5fe31c61e8e3ef8))

## [0.3.1](https://github.com/MiguelMedeiros/unforgit/compare/v0.3.0...v0.3.1) (2026-06-10)


### Bug Fixes

* clear quality findings after release ([9d02b76](https://github.com/MiguelMedeiros/unforgit/commit/9d02b7648edc97f48358d603b5a0544cf421f326))

## [0.3.0](https://github.com/MiguelMedeiros/unforgit/compare/v0.2.1...v0.3.0) (2026-06-10)


### Features

* **cli:** manage local reset backups ([689317d](https://github.com/MiguelMedeiros/unforgit/commit/689317d678aea927766118bfd419b5d4d6f80c0a))

## [0.2.1](https://github.com/MiguelMedeiros/unforgit/compare/v0.2.0...v0.2.1) (2026-06-10)


### Bug Fixes

* **cli:** back up local reset database ([98d5b73](https://github.com/MiguelMedeiros/unforgit/commit/98d5b73123d1f6b6814b40ff22f2df92ec616d9e))

## [0.2.0](https://github.com/MiguelMedeiros/unforgit/compare/v0.1.0...v0.2.0) (2026-06-10)


### Features

* **cli:** harden doctor diagnostics ([e018ba9](https://github.com/MiguelMedeiros/unforgit/commit/e018ba98a0dc4ac77c27930ec148a8f4f1066762))


### Bug Fixes

* **cli:** harden IDE integration file writes ([21ec820](https://github.com/MiguelMedeiros/unforgit/commit/21ec8208c993fee67fcbe1e30a069c2bb422adbe))
* **config:** harden config file writes ([7110b6e](https://github.com/MiguelMedeiros/unforgit/commit/7110b6e843cd54fedf001b457dc90298b30016b6))

## 0.1.0 (2026-06-09)

Initial public release of Unforgit.

### Highlights

- Git-backed durable memory for AI agents and developer workflows.
- Local CLI for adding, recalling, syncing, curating, consolidating, and linking memories.
- MCP server integration for agent tool access.
- Local and remote storage packages with Prisma-backed remote service support.
- Website and documentation for installation, Hermes integration, and MCP setup.
- GitHub Actions CI quality gate for lint, tests, Prisma client generation, and builds.
