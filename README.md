# openaire-mcp

Search [OpenAIRE](https://graph.openaire.eu/) from Claude or any other MCP client: publications, research datasets, software, and funded projects such as Horizon Europe. No account or API key is needed.

This is an unofficial project, not affiliated with or endorsed by OpenAIRE.

## Tools

| Tool | Finds | Search by |
|---|---|---|
| `search_research` | Publications, datasets, software | Topic, DOI, author, organisation, grant number; filter by type, year, open access, peer review; sort by relevance, date or citations |
| `search_projects` | Funded research projects | Topic, grant number, funder, partner country, organisation, status, start year |

Example questions:

- "Use OpenAIRE to find open datasets on concrete carbonation since 2016."
- "Which ongoing EU projects on low-carbon concrete have a Romanian partner?"
- "List the publications linked to grant 101207802."

## Install

### Claude Desktop

1. Download the `.mcpb` file from the [latest release](https://github.com/Moutamanro/openaire-mcp/releases/latest). To build it yourself instead, clone this repository and run `npm ci`, then `npm run pack` (needs Node.js 20 or newer).
2. In Claude, open Settings → Extensions → Advanced settings → Install Extension, and choose the file. In newer versions, Extensions is under Settings → Desktop app.
3. Check that the extension says Enabled.

### Other MCP clients

You need [Node.js](https://nodejs.org/) 20 or newer.

```bash
git clone https://github.com/Moutamanro/openaire-mcp.git
cd openaire-mcp
npm ci
npm run build
```

Then add the server with the full path to your copy:

```json
{
  "mcpServers": {
    "openaire": {
      "command": "node",
      "args": ["/full/path/to/openaire-mcp/extension/server.cjs"]
    }
  }
}
```

## Limits

- OpenAIRE allows 60 requests an hour without an account. This server does not support signing in.
- The search matches words anywhere in a record, including project acronyms, so check that results are on topic.
- Each abstract is cut to about 700 characters, and each search returns up to 50 records per page.
- Check the licence of each dataset at its source before you reuse it.

## Development

`npm test` runs the unit tests, which need no network. `npm run pack` builds `openaire-search.mcpb`. The server uses the parameter-based V3 of the [OpenAIRE Graph API](https://graph.openaire.eu/docs/apis/graph-api/).

## How to cite

Use the "Cite this repository" button on GitHub, or see [CITATION.cff](CITATION.cff).

## Data and licence

The records come from the OpenAIRE Graph, which is licensed under CC BY. Acknowledge OpenAIRE when you use them. The code is under the [MIT licence](LICENSE); the libraries bundled in the extension are listed in [THIRD-PARTY-NOTICES.txt](extension/THIRD-PARTY-NOTICES.txt).

The code was written with Claude (Anthropic).
