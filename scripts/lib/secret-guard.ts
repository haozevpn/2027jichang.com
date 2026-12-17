import crypto from 'node:crypto';

/**
 * 不可逆 SHA-256 敏感凭据与未公开后台指纹集合。
 * 严禁在公开仓库源码中明文记录原始后台域名、管理邮箱或密码字符串。
 */
const FORBIDDEN_SECRET_SHA256_SET = new Set([
  '8f9da342d54ba254f6fd8e0e34acc4293c12653c2320b019a1845f5dbfb427a1',
  '2ab099af5b544be7dc0e48c61c44e28c42f8e437b6a5e4bed059069f62025e45',
  '3e8fe029e4c6a4135e28c26b44c832d61a169bd118b24bc29d378a115733ccb4',
  '10b4cdf7834cad316c0f583d5b87efe60af16cb5e99705538b2f925f49364264',
  '5a5b0a7bcc4731fc3508dd3de511b5f36e85b664fc8de6bf3fdb2c5970b2d228',
  'bca90b7ef8470db8628f8b21650d07ea5e870b4743c6c05ebf79a5c9f7cfff2c',
  '0be15ad8daccdee2efaf0bba45a7e0e0f17b2189a57c836d4c2a721a76d0d4e8',
  '7cd7e87fcff63ba9f6c97485afbdcc454c48f6227575b7b4a13758ea9b8efa1f',
  '7e132d24b0a5eed7d84631f53379c737c59950dd5b14762fa76ba0382fa3e522',
  'e27e2042ead8de19bb71dee774a4d19b9cac6aa30ce6dc1979d37d170e282701',
  '6109f2464acb9fce6dcc2329e2d600b36c9601e13825c014f68194bba8e05b94',
  'a2e82ef42f36bec46621d9b63673750a64b306c4ce53068265326f3cdb7e1cce',
  '86393c94510771e25fcb314ba1d12ce2c826292fc9e872efa879bab27eeb531e',
  '0ee59597069ee21637ca6b4f3b105276693ec308b2647179a09df30c61c5feb8',
  'd1bdc45593d99de1a7e66abeb437a69763d83d50647a60a5d7e16b4673567e12',
]);

export function findForbiddenSecretHits(text: string): string[] {
  const hits = new Set<string>();
  const tokens = text.toLowerCase().match(/[a-z0-9._@-]{6,}/g);
  if (!tokens) return [];

  for (const tok of tokens) {
    const clean = tok.replace(/^[.-]+|[.-]+$/g, '');
    if (clean.length < 6) continue;
    const digest = crypto.createHash('sha256').update(clean).digest('hex');
    if (FORBIDDEN_SECRET_SHA256_SET.has(digest)) {
      hits.add(digest.slice(0, 12));
    }
  }
  return Array.from(hits);
}
