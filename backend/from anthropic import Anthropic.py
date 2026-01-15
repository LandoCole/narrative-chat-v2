from anthropic import Anthropic

client = Anthropic(
    api_key="k-ant-api03-peefaTOdSeIIXkW40rfVIbXCW-WhRmTgES3yqzawpNVs-N63ySUwdGuyUjhkMI3SbYpThmr-et5l28rRkIIRUg-UlatnAAA",
)
page = client.models.list()
page = page.data[0]
print(page.id)