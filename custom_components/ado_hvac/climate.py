"""Push-only climate entity. No polling or optimistic state."""
import asyncio
from contextlib import suppress
from homeassistant.components.climate import ClimateEntity, ClimateEntityFeature, HVACMode
from homeassistant.const import ATTR_TEMPERATURE, UnitOfTemperature
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.device_registry import DeviceInfo
from . import DOMAIN

from .protocol import FAN


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities([AdoClimate(entry)])


class AdoClimate(ClimateEntity):
    _attr_should_poll = False
    _attr_has_entity_name = True
    _attr_name = None
    _attr_temperature_unit = UnitOfTemperature.CELSIUS
    _attr_min_temp = 16
    _attr_max_temp = 30
    _attr_target_temperature_step = 1
    _attr_hvac_modes = [HVACMode.OFF, HVACMode.COOL, HVACMode.FAN_ONLY]
    _attr_fan_modes = list(FAN)
    _attr_available = False
    _attr_hvac_mode = None

    def __init__(self, entry):
        self.entry = entry
        self._attr_unique_id = entry.entry_id
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)}, name=entry.title,
            manufacturer="ADO Smart", model="EP-W202 HVAC")
        self.link = entry.runtime_data
        self.link.notify = self._changed
        self._attr_supported_features = ClimateEntityFeature(0)
        if self.link.writable:
            self._attr_supported_features = (
                ClimateEntityFeature.TARGET_TEMPERATURE | ClimateEntityFeature.FAN_MODE
                | ClimateEntityFeature.TURN_ON | ClimateEntityFeature.TURN_OFF)

    async def async_added_to_hass(self):
        await super().async_added_to_hass()
        self.task = self.entry.async_create_background_task(
            self.hass, self.link.run(), f"ado_hvac_{self.entry.entry_id}")

    async def async_will_remove_from_hass(self):
        self.task.cancel()
        with suppress(asyncio.CancelledError):
            await self.task
        await super().async_will_remove_from_hass()

    def _changed(self):
        s = self.link.state
        self._attr_available = s is not None
        if s:
            self._attr_hvac_mode = HVACMode(s["mode"]) if s["power"] else HVACMode.OFF
            self._attr_target_temperature = s["temperature"] if s["mode"] == "cool" else None
            self._attr_fan_mode = s["fan"]
        self.async_write_ha_state()

    async def _send(self, *changes):
        try:
            await self.link.apply(changes)
        except (OSError, ValueError) as err:
            messages = {
                "Read-only entry": "只读模式，请在 ADO HVAC 设置中允许控制",
                "No safe send window": "未等到合适的发送时段，未发送本条指令",
                "Command expired in queue": "排队超时，未发送本条指令",
                "No recent indoor-unit status": "缺少近期内机状态，请检查通信",
                "Temperature unavailable in fan mode": "送风模式无法调温",
            }
            detail = "通信超时，请核对设备当前状态" if isinstance(err, TimeoutError) else messages.get(str(err), str(err))
            raise HomeAssistantError(f"ADO HVAC · {detail}") from err

    async def async_set_hvac_mode(self, hvac_mode):
        if hvac_mode == HVACMode.OFF:
            await self.async_turn_off()
        else:
            await self._send(("mode", hvac_mode), ("power", True))

    async def async_turn_on(self):
        await self._send(("power", True))

    async def async_turn_off(self):
        await self._send(("power", False))

    async def async_set_temperature(self, **kwargs):
        await self._send(("temperature", kwargs[ATTR_TEMPERATURE]))

    async def async_set_fan_mode(self, fan_mode):
        await self._send(("fan", fan_mode))

