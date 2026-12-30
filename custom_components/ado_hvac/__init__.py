"""ADO Smart HVAC."""
DOMAIN = "ado_hvac"


async def async_setup(hass, config):
    from .panel import register
    await register(hass)
    return True


async def async_setup_entry(hass, entry):
    from .link import Link
    from .protocol import Decoder, command
    cfg = entry.data
    control = entry.options.get("control", cfg.get("control", False))
    link = Link(cfg["host"], cfg["port"], lambda: None, control,
                decoder_factory=Decoder, encode=command)
    link.window = tuple(entry.options.get("window", (250, 550)))
    link.adaptive = entry.options.get("adaptive", True)
    entry.runtime_data = link
    await hass.config_entries.async_forward_entry_setups(entry, ["climate"])
    entry.async_on_unload(entry.add_update_listener(_reload))
    return True


async def _reload(hass, entry):
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass, entry):
    return await hass.config_entries.async_unload_platforms(entry, ["climate"])
