var express = require('express')
var router = express.Router()
const {protect,authorize_role} = require('../middleware/authenticate.js');
const { createDriver, listDrivers, getDriver, updateDriver, deleteDriver, loginDriver } = require('../controllers/Driver');

router.route('/')
	.get(protect, authorize_role('admin'), listDrivers)
	.post(protect, authorize_role('admin'), createDriver)

router.route('/:id')
	.get(protect, authorize_role('admin','driver'), getDriver)
	.patch(protect, authorize_role('admin','driver'), updateDriver)
	.delete(protect, authorize_role('admin'), deleteDriver)

router.route('/login')
	.post(loginDriver)

module.exports = router


