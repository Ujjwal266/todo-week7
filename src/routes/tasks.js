const router = require('express').Router();
const ctrl = require('../controllers/taskController');
const { validateId, validateTaskBody } = require('../middleware/validate');

router.post('/', validateTaskBody({ partial: false }), ctrl.createTask);
router.get('/', ctrl.getTasks);
router.get('/:id', validateId, ctrl.getTask);
router.put('/:id', validateId, validateTaskBody({ partial: false }), ctrl.updateTask); // full replace
router.patch('/:id', validateId, validateTaskBody({ partial: true }), ctrl.updateTask); // partial update
router.delete('/:id', validateId, ctrl.deleteTask);

module.exports = router;
