"""Admin-only diagnostics. Raw bytes never enter recorder or logs."""
from pathlib import Path

import voluptuous as vol
from homeassistant.components import websocket_api, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.helpers import entity_registry as er
from homeassistant.config_entries import ConfigEntryState
from . import DOMAIN


async def register(hass):
    root = Path(__file__).parent
    await hass.http.async_register_static_paths([
        StaticPathConfig("/ado-hvac-assets/panel.js", str(root / "panel.js"), False),
        StaticPathConfig("/ado-hvac-assets/logo.png", str(root / "brand/logo.png"), True),
    ])
    websocket_api.async_register_command(hass, inspect_links)
    await panel_custom.async_register_panel(
        hass, frontend_url_path="ado-hvac", webcomponent_name="ado-hvac-panel",
        sidebar_title="ADO HVAC", sidebar_icon="mdi:air-conditioner",
        module_url="/ado-hvac-assets/panel.js?v=0.2.0", require_admin=True)


@websocket_api.websocket_command({
    vol.Required("type"): "ado_hvac/inspect",
    vol.Optional("probe"): str,
    vol.Optional("monitor"): str,
})
@websocket_api.require_admin
@websocket_api.async_response
async def inspect_links(hass, connection, msg):
    rows = []
    result = None
    registry = er.async_get(hass)
    for entry in hass.config_entries.async_entries(DOMAIN):
        if entry.state is not ConfigEntryState.LOADED:
            continue
        link = entry.runtime_data
        if msg.get("probe") == entry.entry_id:
            result = await link.probe()
        rows.append(dict(id=entry.entry_id, name=entry.title,
                         entity=registry.async_get_entity_id("climate", DOMAIN, entry.entry_id),
                         **link.snapshot(msg.get("monitor") == entry.entry_id)))
    connection.send_result(msg["id"], {"devices": rows, "test": result})

